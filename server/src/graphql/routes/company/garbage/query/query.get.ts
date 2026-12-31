import { isPublicDemoIdentity } from '@/api/demoIdentity'
import { extendType, inputObjectType, nullable } from 'nexus'
import { companyWasteReport } from '@/services/reports/waste'

export const CompanyGarbageGetQueryProps = inputObjectType({
  name: 'CompanyGarbageGetQueryProps',
  definition(t) {
    t.nonNull.int('company_ID')
    t.nonNull.string('garbage_dateFrom')
    t.nonNull.string('garbage_dateTo')
  },
})

export const CompanyGarbageGetQueryResult = extendType({
  type: 'CompanyGarbageQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'CompanyGarbageType',
      args: { props: nullable('CompanyGarbageGetQueryProps') },
      resolve(_parent, { props }, { user, prisma }) {
        return companyWasteReport(prisma, user, props, process.env.DEMO_MODE === 'true' && !!user && isPublicDemoIdentity(user))
      },
    })
  },
})
