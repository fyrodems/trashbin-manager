import { extendType, inputObjectType, nullable } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { personalApplications } from '@/services/official/applications'

export const OfficialApplicationsUserInfoQueryProps = inputObjectType({
  name: 'OfficialApplicationsUserInfoQueryProps',
  definition(t) {
    t.string('users_data')
  },
})

export const OfficialApplicationUserInfoGetQuery = extendType({
  type: 'OfficialApplicationsUserInfoQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'PersonalDataApplicationsType',
      authorize: hasRole([5, 6]),
      args: {
        props: nullable('OfficialApplicationsUserInfoQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return personalApplications(prisma, user, props?.users_data)
      },
    })
  },
})
