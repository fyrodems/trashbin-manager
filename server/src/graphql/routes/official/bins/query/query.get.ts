import { extendType, inputObjectType, nonNull } from 'nexus'
import { activeCommunities } from '@/utils/routeAuth'

export const OfficialBinGetQueryProps = inputObjectType({
  name: 'OfficialBinGetQueryProps',
  definition(t) {
    t.nonNull.int('dumpsterBin_ID')
  },
})

export const OfficialBinsGetQueryResult = extendType({
  type: 'OfficialBinsQuery',
  definition(t) {
    t.nullable.field('get', {
      type: 'DumpsterBinType',
      args: {
        props: nonNull('OfficialBinGetQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        const { dumpsterBin_ID } = props
        if (!user) {
          throw new TypeError('Unauthorized')
        }

        if (user.users_typeID === 5 || user.users_typeID === 6) {
          const communities = await activeCommunities(prisma, user.users_ID)
          const bin = await prisma.dumpster_Bin.findFirst({
            where: {
              dumpsterBin_ID,
              dumpster: { dumpster_communityID: { in: communities }, dumpster_statusID: 27 },
            },
          })

          return bin
        }

        throw new TypeError('Unauthorized')
      },
    })
  },
})
