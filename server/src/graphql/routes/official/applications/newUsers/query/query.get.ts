import { extendType, inputObjectType, nullable } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { newUsers } from '@/services/official/applications'

export const OfficialApplicationsNewUsersQueryProps = inputObjectType({
  name: 'OfficialApplicationsNewUsersQueryProps',
  definition(t) {
    t.string('users_data')
  },
})

export const NewUsersGetQuery = extendType({
  type: 'OfficialApplicationsNewUsersQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'UserInfoType',
      authorize: hasRole([5, 6]),
      args: {
        props: nullable('OfficialApplicationsNewUsersQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return newUsers(prisma, user, props?.users_data)
      },
    })
  },
})
