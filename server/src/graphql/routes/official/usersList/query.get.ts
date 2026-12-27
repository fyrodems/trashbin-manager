import { extendType, inputObjectType, objectType, nullable } from 'nexus'
import { GraphQLError } from 'graphql'
import { activeCommunities } from '@/utils/routeAuth'

export const OfficialUserInfoGetQueryResult = objectType({
  name: 'OfficialUserInfoGetQueryResult',
  definition() {},
})

export const OfficialUserInfoGetQueryExtension = extendType({
  type: 'OfficialUserInfoQuery',
  definition(t) {
    t.field('get', {
      type: 'OfficialUserInfoGetQueryResult',
      args: {
        props: nullable('OfficialUserInfoGetQueryProps'),
      },
      resolve() {
        return true
      },
    })
  },
})

export const OfficialUserInfoGetQueryProps = inputObjectType({
  name: 'OfficialUserInfoGetQueryProps',
  definition(t) {
    t.string('users_name')
    t.int('limit')
    t.int('offset')
  },
})

export const OfficialUserInfoGetQueryResultUsage = extendType({
  type: 'OfficialUserInfoGetQueryResult',
  definition(t) {
    t.list.nonNull.field('result', {
      type: 'OfficialUserSearchType',
      args: {
        props: nullable('OfficialUserInfoGetQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        if (!user || ![5, 6].includes(user.users_typeID)) {
          throw new TypeError('Unauthorized')
        }
        const limit = props?.limit ?? 25
        const offset = props?.offset ?? 0
        if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(offset) || offset < 0 || offset > 10000) {
          throw new GraphQLError('Invalid pagination', { extensions: { code: 'BAD_USER_INPUT' } })
        }
        const communities = await activeCommunities(prisma, user.users_ID)
        if (!communities.length) return []

        const search = props?.users_name?.trim()
        return prisma.users.findMany({
          take: limit,
          skip: offset,
          orderBy: { users_ID: 'asc' },
          where: {
            users_typeID: 4,
            UsersAddress: {
              some: {
                usersAddress_statusID: { in: [24, 25] },
                usersAddress_communityID: { in: communities },
              },
            },
            ...(search ? {
              OR: [
                { users_login: { contains: search } },
                { users_name: { contains: search } },
                { users_identificationNumber: { contains: search } },
                { users_phoneNumber: { contains: search } },
              ],
            } : {}),
          },
          select: {
            users_ID: true,
            users_name: true,
            users_identificationNumber: true,
            users_login: true,
            users_statusID: true,
            users_phoneNumber: true,
          },
        })
      },
    })
  },
})
