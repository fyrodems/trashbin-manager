import { extendType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

export const GetUserCardsInfoWithDumpsterQuery = extendType({
  type: 'UserCardQuery',
  definition(t) {
    t.list.nonNull.field('cardsAndDumpsters', {
      type: 'CardsWithMatchingDumpstersType',
      authorize: loggedIn(),
      async resolve(_parent, _args, { user, prisma }) {
        if (!user) {
          throw new TypeError('Unauthorized')
        }

        const cards = await prisma.users_Cards.findMany({
          where: { usersCards_userID: user.users_ID, usersCards_statusID: 4 },
          select: { usersCards_ID: true, usersCards_number: true, usersCards_dumpstersIDs: true },
        })
        const cardIds = (ids: string) => ids.split(';').map(Number).filter(id => Number.isInteger(id) && id > 0)
        const dumpsters = await prisma.dumpster.findMany({
          where: { dumpster_ID: { in: cards.flatMap(c => cardIds(c.usersCards_dumpstersIDs)) } },
        })
        return cards.map(card => ({
          ...card,
          dumpsters: dumpsters.filter(d => cardIds(card.usersCards_dumpstersIDs).includes(d.dumpster_ID)),
        }))
      },
    })
  },
})
