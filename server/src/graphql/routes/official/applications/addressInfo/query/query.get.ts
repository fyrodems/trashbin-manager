import { extendType, inputObjectType, nullable } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { addressApplications } from '@/services/official/applications'

export const OfficialApplicationsAddressInfoQueryProps = inputObjectType({
  name: 'OfficialApplicationsAddressInfoQueryProps',
  definition(t) {
    t.string('users_data')
  },
})

export const OfficialApplicationAddressInfoGetQuery = extendType({
  type: 'OfficialApplicationsAddressInfoQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'NewAddressType',
      authorize: hasRole([5, 6]),
      args: {
        props: nullable('OfficialApplicationsAddressInfoQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return addressApplications(prisma, user, props?.users_data)
      },
    })
  },
})
