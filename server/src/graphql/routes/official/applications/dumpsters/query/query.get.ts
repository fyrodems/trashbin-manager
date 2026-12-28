import { extendType, inputObjectType, nullable } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { dumpsterApplications } from '@/services/official/applications'

export const OfficialApplicationsDumpstersQueryProps = inputObjectType({
  name: 'OfficialApplicationsDumpstersQueryProps',
  definition(t) {
    t.string('users_data')
  },
})

export const OfficialApplicationDumpstersGetQuery = extendType({
  type: 'OfficialApplicationsDumpstersQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'NewDumpsterApplicationType',
      authorize: hasRole([5, 6]),
      args: {
        props: nullable('OfficialApplicationsDumpstersQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return dumpsterApplications(prisma, user, props?.users_data)
      },
    })
  },
})
