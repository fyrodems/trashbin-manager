import type { Prisma } from '@prisma/client'
import { addressScope, complete, groupBy, linkedIds, officialScope, publicUser, RELATION_LIMIT, userSearch, type Actor } from './scope'

const take = RELATION_LIMIT + 1
export async function cardApplications(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, search?: string | null) {
  const communities = await officialScope(prisma, actor)
  const scope = addressScope(communities)
  const applications = complete(await prisma.cards_Applications.findMany({
    where: { cardsApplications_statusID: 9, user: { ...userSearch(search), users_statusID: { in: [1, 3] }, UsersAddress: { some: scope } } },
    orderBy: { cardsApplications_ID: 'asc' }, take,
  }))
  const userIds = [...new Set(applications.map(application => application.cardsApplications_userID))]
  const shelterIds = complete([...new Set(applications.flatMap(application => linkedIds(application.cardsApplications_dumpstersIDs)))])
  const [users, addresses, shelters] = await Promise.all([
    prisma.users.findMany({ where: { users_ID: { in: userIds }, UsersAddress: { some: scope } }, select: publicUser, take }),
    prisma.users_Address.findMany({ where: { ...scope, usersAddress_userID: { in: userIds } }, orderBy: { usersAddress_ID: 'asc' }, take }),
    prisma.dumpster.findMany({ where: { dumpster_ID: { in: shelterIds }, dumpster_communityID: { in: communities } }, orderBy: { dumpster_ID: 'asc' }, take }),
  ])
  const byUser = new Map(complete(users).map(user => [user.users_ID, user]))
  const byAddress = groupBy(complete(addresses), address => address.usersAddress_userID)
  const byShelter = new Map(complete(shelters).map(shelter => [shelter.dumpster_ID, shelter]))
  let links = 0
  return applications.flatMap(application => {
    const user = byUser.get(application.cardsApplications_userID)
    const dumpsters = linkedIds(application.cardsApplications_dumpstersIDs).flatMap(id => {
      const shelter = byShelter.get(id)
      return shelter ? [shelter] : []
    })
    if (!user || !dumpsters.length) return []
    links += dumpsters.length
    if (links > RELATION_LIMIT) throw new Error('Relation limit exceeded')
    return [{
      ...application, cardsApplications_dateAdded: application.cardsApplications_dateAdded.toISOString(),
      cardsApplications_dateReviewed: application.cardsApplications_dateReviewed?.toISOString(),
      user: { ...user, addresses: byAddress.get(user.users_ID) ?? [] }, dumpsters,
    }]
  })
}

export async function dumpsterApplications(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, search?: string | null) {
  const communities = await officialScope(prisma, actor)
  const scope = addressScope(communities, [24, 25])
  const applications = complete(await prisma.dumpsters_Applications.findMany({
    where: { dumpstersApplications_statusID: 9, dumpster: { dumpster_communityID: { in: communities } },
      user: { ...userSearch(search), users_statusID: { in: [1, 3] }, UsersAddress: { some: scope } } },
    orderBy: { dumpstersApplications_ID: 'asc' }, take,
  }))
  const [users, cards, shelters] = await Promise.all([
    prisma.users.findMany({ where: { users_ID: { in: applications.map(application => application.dumpstersApplications_userID) } }, select: publicUser, take }),
    prisma.users_Cards.findMany({ where: { usersCards_ID: { in: applications.map(application => application.dumpstersApplications_cardID) } },
      select: { usersCards_ID: true, usersCards_number: true, usersCards_userID: true, usersCards_rentedToUserID: true }, take }),
    prisma.dumpster.findMany({ where: { dumpster_ID: { in: applications.map(application => application.dumpstersApplications_dumpsterID) }, dumpster_communityID: { in: communities } }, take }),
  ])
  const byUser = new Map(complete(users).map(user => [user.users_ID, user]))
  const byCard = new Map(complete(cards).map(card => [card.usersCards_ID, card]))
  const byShelter = new Map(complete(shelters).map(shelter => [shelter.dumpster_ID, shelter]))
  return applications.flatMap(application => {
    const user = byUser.get(application.dumpstersApplications_userID)
    const card = byCard.get(application.dumpstersApplications_cardID)
    const shelter = byShelter.get(application.dumpstersApplications_dumpsterID)
    if (!user || !card || !shelter || (card.usersCards_userID !== user.users_ID && card.usersCards_rentedToUserID !== user.users_ID)) return []
    return [{ ...application,
      dumpstersApplications_dateAdded: application.dumpstersApplications_dateAdded.toISOString(),
      dumpstersApplications_dateReviewed: application.dumpstersApplications_dateReviewed?.toISOString(),
      dumpstersApplications_userName: user.users_name,
      dumpstersApplications_cardNumber: card.usersCards_number,
      dumpstersApplications_dumpsterName: shelter.dumpster_name,
    }]
  })
}

export async function addressApplications(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, search?: string | null) {
  const communities = await officialScope(prisma, actor)
  const applications = complete(await prisma.address_Applications.findMany({
    where: { addressApplications_statusID: 9, addressApplications_communityID: { in: communities },
      user: { ...userSearch(search), users_statusID: { in: [1, 3] } } },
    orderBy: { addressApplications_ID: 'asc' }, take,
  }))
  const ids = [...new Set(applications.map(application => application.addressApplications_userID))]
  const [users, addresses] = await Promise.all([
    prisma.users.findMany({ where: { users_ID: { in: ids } }, select: publicUser, take }),
    prisma.users_Address.findMany({ where: { ...addressScope(communities, [24, 25]), usersAddress_userID: { in: ids } }, orderBy: { usersAddress_ID: 'asc' }, take }),
  ])
  const byUser = new Map(complete(users).map(user => [user.users_ID, user]))
  const byAddress = groupBy(complete(addresses), address => address.usersAddress_userID)
  return applications.flatMap(application => {
    const user = byUser.get(application.addressApplications_userID)
    if (!user) return []
    return [{ ...application, addressApplications_dateAdded: application.addressApplications_dateAdded.toISOString(),
      addressApplications_dateReviewed: application.addressApplications_dateReviewed?.toISOString(),
      user: { ...user, addresses: byAddress.get(user.users_ID) ?? [] },
    }]
  })
}

export async function personalApplications(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, search?: string | null) {
  const communities = await officialScope(prisma, actor)
  const applications = complete(await prisma.personalData_Applications.findMany({
    where: { personalDataApplications_statusID: 9, user: { ...userSearch(search), UsersAddress: { some: addressScope(communities) } } },
    orderBy: { personalDataApplications_ID: 'asc' }, take,
  }))
  const users = complete(await prisma.users.findMany({
    where: { users_ID: { in: applications.map(application => application.personalDataApplications_userID) } }, select: publicUser, take,
  }))
  const byUser = new Map(users.map(user => [user.users_ID, user]))
  return applications.flatMap(application => {
    const user = byUser.get(application.personalDataApplications_userID)
    return user ? [{ ...application, personalDataApplications_dateAdded: application.personalDataApplications_dateAdded.toISOString(),
      personalDataApplications_dateReviewed: application.personalDataApplications_dateReviewed?.toISOString(),
      personalDataApplications_oldName: user.users_name }] : []
  })
}

export async function newUsers(prisma: Prisma.TransactionClient, actor: Actor | null | undefined, search?: string | null) {
  const communities = await officialScope(prisma, actor)
  const scope = addressScope(communities, [24, 25])
  const users = complete(await prisma.users.findMany({
    where: { ...userSearch(search), users_statusID: 3, UsersAddress: { some: scope } },
    select: publicUser, orderBy: { users_ID: 'asc' }, take,
  }))
  const addresses = groupBy(complete(await prisma.users_Address.findMany({
    where: { ...scope, usersAddress_userID: { in: users.map(user => user.users_ID) } }, orderBy: { usersAddress_ID: 'asc' }, take,
  })), address => address.usersAddress_userID)
  return users.map(user => ({ ...user, addresses: addresses.get(user.users_ID) ?? [] })).filter(user => user.addresses.length)
}
