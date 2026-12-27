import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const CompanyQuery = objectType({
  name: 'CompanyQuery',
  definition() {},
})

/**
 * Add query `company` to base `Query` type
 */
export const CompanyQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('company', {
      type: 'CompanyQuery',
      authorize: hasRole([9, 10]),
      resolve() {
        return true
      },
    })
  },
})
