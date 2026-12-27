import { extendType, inputObjectType, nonNull } from 'nexus'
import { activeCommunities } from '@/utils/routeAuth'

export const CommonDumpstersGetQueryProps = inputObjectType({
  name: 'CommonDumpstersGetQueryProps',
  definition(t) {
    t.nonNull.list.nonNull.int('communities')
    t.nullable.int('ownerID')
  },
})

export const CommonDumpstersGetQuery = extendType({
  type: 'CommonDumpstersQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'CommonDumpstersInfoType',
      args: {
        props: nonNull('CommonDumpstersGetQueryProps'),
      },
      async resolve(_parent, { props }, { prisma, user }) {
        const { communities, ownerID } = props
        if (!user) throw new TypeError('Unauthorized')

        if (ownerID != null) {
          if (![9, 10].includes(user.users_typeID) || ownerID !== user.users_ID) {
            throw new TypeError('Unauthorized')
          }
          const usersDumpsters = await prisma.dumpster_Owners.findMany({
            where: {
              AND: [
                { dumpsterOwners_ownerID: ownerID },
                { dumpsterOwners_statusID: 17 },
              ],
            },
          })
          const usersDumpstersIDs = usersDumpsters.map(
            (d) => d.dumpsterOwners_dumpsterID
          )
          const dumpsters = await prisma.dumpster.findMany({
            where: {
              AND: [
                { dumpster_ID: { in: usersDumpstersIDs } },
                { dumpster_statusID: 27 },
              ],
            },
          })
          return dumpsters
        }

        const allowed = await activeCommunities(prisma, user.users_ID)
        const dumpsters = await prisma.dumpster.findMany({
          where: {
            dumpster_communityID: { in: communities.filter(id => allowed.includes(id)) },
            dumpster_statusID: 27,
          },
        })
        return dumpsters
      },
    })
  },
})
