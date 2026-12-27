import { extendType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

function ratesByType(rates: Array<{ rate_typeID: number; rate_value: number }>) {
  const value = (type: number) => rates.find(rate => rate.rate_typeID === type)?.rate_value
  return { paper: value(11), plastic: value(13), glass: value(14), bio: value(12), mixed: value(15) }
}

export const UserContractGetQuery = extendType({
  type: 'UserContractQuery',
  definition(t) {
    t.nonNull.field('get', {
      type: 'UserContractType',
      authorize: loggedIn(),
      async resolve(_parent, _args, { user, prisma }) {
        if (!user) {
          throw new TypeError('Unauthorized')
        }

        const userContracts = await prisma.users_Contract.findMany({
          where: { usersContract_userID: user.users_ID },
          include: { Rate: { where: { rate_statusID: 13 } } },
        })
        const rentedCards = await prisma.users_Cards.findMany({
          where: { usersCards_statusID: 4, usersCards_rentedToUserID: user.users_ID },
          select: { usersCards_dumpstersIDs: true },
        })
        const dumpsterIds = rentedCards.flatMap(card =>
          card.usersCards_dumpstersIDs.split(';').map(Number).filter(id => Number.isInteger(id) && id > 0)
        )
        const housingContracts = await prisma.dumpster_Contract.findMany({
          where: { dumpsterContract_dumpsterID: { in: dumpsterIds }, dumpsterContract_statusID: 15 },
          include: { Rate: { where: { rate_statusID: 13 } } },
        })
        return {
          userContracts: userContracts.map(contract => ({
            ...contract,
            usersContract_dateFrom: contract.usersContract_dateFrom.toISOString(),
            usersContract_dateTo: contract.usersContract_dateTo.toISOString(),
            rates: ratesByType(contract.Rate),
          })),
          housingAssociationContracts: housingContracts.map(contract => ({
            ...contract,
            dumpsterContract_dateFrom: contract.dumpsterContract_dateFrom.toISOString(),
            dumpsterContract_dateTo: contract.dumpsterContract_dateTo.toISOString(),
            rates: ratesByType(contract.Rate),
          })),
        }
      },
    })
  },
})
