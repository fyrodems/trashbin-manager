import { GraphQLError } from 'graphql'
import type { Prisma, Rate } from '@prisma/client'
import { addressScope, complete, groupBy, linkedIds, officialScope, publicUser, RELATION_LIMIT, type Actor } from './scope'

const take = RELATION_LIMIT + 1
const cardSelect = {
  usersCards_ID: true, usersCards_userID: true, usersCards_statusID: true,
  usersCards_number: true, usersCards_rentedToUserID: true, usersCards_dumpstersIDs: true,
} as const

function ratesByType(rates: Rate[]) {
  const value = (type: number) => rates.find(rate => rate.rate_typeID === type)?.rate_value
  return { paper: value(11), plastic: value(13), glass: value(14), bio: value(12), mixed: value(15) }
}

export async function selectedUserData(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, targetId?: number, page?: { addressLimit?: number | null; addressOffset?: number | null } | null) {
  const communities = await officialScope(prisma, actor)
  if (!actor || !targetId || !communities.length) throw new TypeError('Unauthorized')
  const scope = addressScope(communities)
  const addressLimit = page?.addressLimit
  const addressOffset = page?.addressOffset ?? 0
  if ((addressLimit != null && (!Number.isInteger(addressLimit) || addressLimit < 1 || addressLimit > RELATION_LIMIT)) ||
      !Number.isInteger(addressOffset) || addressOffset < 0 || addressOffset > 10000 ||
      (addressLimit == null && addressOffset !== 0)) {
    throw new GraphQLError('Invalid address pagination', { extensions: { code: 'BAD_USER_INPUT' } })
  }
  const basicInfo = await prisma.users.findFirst({
    where: { users_ID: targetId, users_typeID: 4, UsersAddress: { some: scope } },
    select: publicUser,
  })
  if (!basicInfo) throw new TypeError('Unauthorized')

  const [addresses, ownedCards, rentedCards, userContracts] = await Promise.all([
    prisma.users_Address.findMany({ where: { ...scope, usersAddress_userID: targetId }, orderBy: { usersAddress_ID: 'asc' }, take: addressLimit ?? take, skip: addressOffset }),
    prisma.users_Cards.findMany({ where: { usersCards_userID: targetId }, select: cardSelect, orderBy: { usersCards_ID: 'asc' }, take }),
    prisma.users_Cards.findMany({ where: { usersCards_rentedToUserID: targetId, usersCards_statusID: 4 }, select: cardSelect, orderBy: { usersCards_ID: 'asc' }, take }),
    prisma.users_Contract.findMany({ where: { usersContract_userID: targetId, usersContract_communityID: { in: communities } }, orderBy: { usersContract_ID: 'asc' }, take }),
  ])
  complete(addresses); complete(ownedCards); complete(rentedCards); complete(userContracts)
  const ownedIds = complete([...new Set(ownedCards.flatMap(card => linkedIds(card.usersCards_dumpstersIDs)))])
  const rentedIds = complete([...new Set(rentedCards.flatMap(card => linkedIds(card.usersCards_dumpstersIDs)))])
  const allIds = complete([...new Set([...ownedIds, ...rentedIds])])
  const shelters = complete(await prisma.dumpster.findMany({
    where: { dumpster_ID: { in: allIds }, dumpster_statusID: 27, dumpster_communityID: { in: communities } },
    orderBy: { dumpster_ID: 'asc' }, take,
  }))
  const shelterIds = shelters.map(shelter => shelter.dumpster_ID)
  const [shelterContracts, bins, userRates] = await Promise.all([
    prisma.dumpster_Contract.findMany({
      where: { dumpsterContract_dumpsterID: { in: shelterIds }, dumpsterContract_communityID: { in: communities }, dumpsterContract_statusID: 15 },
      orderBy: { dumpsterContract_ID: 'asc' }, take,
    }),
    prisma.dumpster_Bin.findMany({ where: { dumpsterBin_dumpsterID: { in: shelterIds } }, orderBy: { dumpsterBin_ID: 'asc' }, take }),
    prisma.rate.findMany({ where: { rate_userContractID: { in: userContracts.map(contract => contract.usersContract_ID) }, rate_dumpsterContractID: null, rate_statusID: 13 }, orderBy: { rate_ID: 'asc' }, take }),
  ])
  const shelterCommunity = new Map(shelters.map(shelter => [shelter.dumpster_ID, shelter.dumpster_communityID]))
  const scopedContracts = complete(shelterContracts).filter(contract =>
    shelterCommunity.get(contract.dumpsterContract_dumpsterID) === contract.dumpsterContract_communityID)
  const shelterRates = complete(await prisma.rate.findMany({
    where: { rate_dumpsterContractID: { in: scopedContracts.map(contract => contract.dumpsterContract_ID) }, rate_userContractID: null },
    orderBy: { rate_ID: 'asc' }, take,
  }))
  const ratesForShelter = groupBy(shelterRates.filter(rate => rate.rate_dumpsterContractID !== null), rate => rate.rate_dumpsterContractID!)
  const ratesForUser = groupBy(complete(userRates).filter(rate => rate.rate_userContractID !== null), rate => rate.rate_userContractID!)
  const contracts = scopedContracts.map(contract => ({
    ...contract,
    dumpsterContract_dateFrom: contract.dumpsterContract_dateFrom.toISOString(),
    dumpsterContract_dateTo: contract.dumpsterContract_dateTo.toISOString(),
    rates: ratesForShelter.get(contract.dumpsterContract_ID) ?? [],
  }))
  const contractsByShelter = groupBy(contracts, contract => contract.dumpsterContract_dumpsterID)
  const binsByShelter = groupBy(complete(bins), bin => bin.dumpsterBin_dumpsterID)
  const shelterDetails = shelters.map(shelter => ({
    ...shelter, bins: binsByShelter.get(shelter.dumpster_ID) ?? [],
    contracts: contractsByShelter.get(shelter.dumpster_ID) ?? [],
  }))
  const byId = new Map(shelterDetails.map(shelter => [shelter.dumpster_ID, shelter]))
  let links = 0
  let expanded = 0
  const cards = ownedCards.map(({ usersCards_dumpstersIDs, ...card }) => {
    const dumpsters = linkedIds(usersCards_dumpstersIDs).flatMap(id => {
      const shelter = byId.get(id)
      return shelter ? [shelter] : []
    })
    links += dumpsters.length
    expanded += dumpsters.reduce((total, shelter) => total + 1 + shelter.bins.length +
      shelter.contracts.reduce((sum, contract) => sum + 1 + contract.rates.length, 0), 0)
    if (expanded > 1000) throw new Error('Relation expansion limit exceeded')
    if (links > RELATION_LIMIT) throw new Error('Relation limit exceeded')
    return { ...card, dumpsters }
  }).filter(card => card.dumpsters.length)
  const activeIds = new Set(cards.filter(card => card.usersCards_statusID === 4).flatMap(card => card.dumpsters.map(shelter => shelter.dumpster_ID)))
  return {
    userType: actor.users_typeID, basicInfo, addressInfo: addresses, cards,
    dumpsters: shelterDetails.filter(shelter => activeIds.has(shelter.dumpster_ID)),
    contracts: {
      userContracts: userContracts.map(contract => ({
        ...contract,
        usersContract_dateFrom: contract.usersContract_dateFrom.toISOString(),
        usersContract_dateTo: contract.usersContract_dateTo.toISOString(),
        rates: ratesByType(ratesForUser.get(contract.usersContract_ID) ?? []),
      })),
      housingAssociationContracts: contracts.filter(contract => rentedIds.includes(contract.dumpsterContract_dumpsterID))
        .map(contract => ({ ...contract, rates: ratesByType(contract.rates.filter(rate => rate.rate_statusID === 13)) })),
    },
  }
}
