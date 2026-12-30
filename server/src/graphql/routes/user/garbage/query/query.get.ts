import { isPublicDemoIdentity } from '@/api/demoIdentity'
import { extendType, nonNull, nullable } from 'nexus'
import { residentWasteReport } from '@/services/reports/waste'

export const UserGarbageGetQueryExtension = extendType({
  type: 'UserGarbageQuery',
  definition(t) {
    t.field('get', {
      type: 'UserGarbageGetQueryResult',
      args: {
        props: nullable('UserGarbageGetQueryProps'),
      },
      resolve() {
        return true
      },
    })
  },
})

export const UserGarbageGetQueryResultUsage = extendType({
  type: 'UserGarbageGetQueryResult',
  definition(t) {
    t.nonNull.field('result', {
      type: 'UserGarbageSummaryQuery',
      args: {
        props: nonNull('UserGarbageGetQueryProps'),
      },
      resolve(_parent, { props }, { user, prisma }) {
        return residentWasteReport(prisma, user, props, process.env.DEMO_MODE === 'true' && !!user && isPublicDemoIdentity(user))
      },
    })
  },
})
