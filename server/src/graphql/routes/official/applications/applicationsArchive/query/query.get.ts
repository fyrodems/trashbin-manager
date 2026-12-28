import { extendType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { applicationArchive } from '@/services/official/archive'

export const OfficialApplicationArchiveGetQuery = extendType({
  type: 'OfficialApplicationsArchiveQuery',
  definition(t) {
    t.nonNull.field('get', {
      type: 'ApplicationArchiveType',
      authorize: hasRole([5, 6]),
      async resolve(_parent, _args, { user, prisma }) {
        return applicationArchive(prisma, user)
      },
    })
  },
})
