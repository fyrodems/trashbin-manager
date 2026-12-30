import type { Prisma } from '@prisma/client'
import { addressScope, complete, linkedIds, officialScope, RELATION_LIMIT, type Actor } from './scope'

const take = RELATION_LIMIT + 1
const userSelect = { users_name: true, users_login: true, users_identificationNumber: true } as const

export async function applicationArchive(prisma: Prisma.TransactionClient, actor: Actor | null | undefined) {
  const communities = await officialScope(prisma, actor)
  // Historical reviews do not store the reviewer's community at review time.
  // Limit to current authorized reviewers AND the application's own scope.
  const reviewer = { users_typeID: { in: [5, 6] }, UsersAddress: { some: addressScope(communities) } }
  const userScope = { UsersAddress: { some: addressScope(communities) } }
  const [addresses, cards, dumpsters, personal] = await Promise.all([
    prisma.address_Applications.findMany({ where: { reviewer, addressApplications_communityID: { in: communities } },
      include: { user: { select: userSelect } }, orderBy: { addressApplications_ID: 'asc' }, take }),
    prisma.cards_Applications.findMany({ where: { reviewer, user: userScope },
      include: { user: { select: userSelect } }, orderBy: { cardsApplications_ID: 'asc' }, take }),
    prisma.dumpsters_Applications.findMany({ where: { reviewer, user: userScope, dumpster: { dumpster_communityID: { in: communities } } },
      include: { user: { select: userSelect }, dumpster: { select: { dumpster_name: true } },
        card: { select: { usersCards_number: true, usersCards_userID: true, usersCards_rentedToUserID: true } } },
      orderBy: { dumpstersApplications_ID: 'asc' }, take }),
    prisma.personalData_Applications.findMany({ where: { reviewer, user: userScope },
      include: { user: { select: userSelect } }, orderBy: { personalDataApplications_ID: 'asc' }, take }),
  ])
  const cardShelterIds = complete([...new Set(complete(cards).flatMap(card => linkedIds(card.cardsApplications_dumpstersIDs)))])
  const scopedShelters = new Set(complete(await prisma.dumpster.findMany({
    where: { dumpster_ID: { in: cardShelterIds }, dumpster_communityID: { in: communities } },
    select: { dumpster_ID: true }, take,
  })).map(shelter => shelter.dumpster_ID))
  return {
    addressApplications: complete(addresses).map(({ user, ...a }) => ({ ...a,
      addressApplications_dateAdded: a.addressApplications_dateAdded.toISOString(),
      addressApplications_dateReviewed: a.addressApplications_dateReviewed?.toISOString(),
      addressApplications_userName: user.users_name, addressApplications_userLogin: user.users_login,
      addressApplications_userIdentificationNumber: user.users_identificationNumber,
    })),
    cardsApplications: cards.filter(card => linkedIds(card.cardsApplications_dumpstersIDs).some(id => scopedShelters.has(id)))
      .map(({ user, ...c }) => ({ ...c,
        cardsApplications_dateAdded: c.cardsApplications_dateAdded.toISOString(),
        cardsApplications_dateReviewed: c.cardsApplications_dateReviewed?.toISOString(),
        cardsApplications_userName: user.users_name, cardsApplications_userLogin: user.users_login,
        cardsApplications_userIdentificationNumber: user.users_identificationNumber,
      })),
    dumpstersApplications: complete(dumpsters).filter(d => d.card.usersCards_userID === d.dumpstersApplications_userID ||
      d.card.usersCards_rentedToUserID === d.dumpstersApplications_userID)
      .map(({ user, dumpster, card, ...d }) => ({ ...d,
        dumpstersApplications_dateAdded: d.dumpstersApplications_dateAdded.toISOString(),
        dumpstersApplications_dateReviewed: d.dumpstersApplications_dateReviewed?.toISOString(),
        dumpstersApplications_userName: user.users_name, dumpstersApplications_userLogin: user.users_login,
        dumpstersApplications_userIdentificationNumber: user.users_identificationNumber,
        dumpstersApplications_cardNumber: card.usersCards_number, dumpstersApplications_dumpsterNumber: dumpster.dumpster_name,
      })),
    personalDataApplications: complete(personal).map(({ user, ...p }) => ({ ...p,
      personalDataApplications_dateAdded: p.personalDataApplications_dateAdded.toISOString(),
      personalDataApplications_dateReviewed: p.personalDataApplications_dateReviewed?.toISOString(),
      personalDataApplications_userName: user.users_name, personalDataApplications_userLogin: user.users_login,
      personalDataApplications_userIdentificationNumber: user.users_identificationNumber,
    })),
  }
}
