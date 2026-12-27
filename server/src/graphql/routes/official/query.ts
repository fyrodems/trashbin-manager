import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const OfficialQuery = objectType({
  name: 'OfficialQuery',
  definition() {},
})

/**
 * Add query `official` to base `Query` type
 */
export const OfficialQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('official', {
      type: 'OfficialQuery',
      authorize: hasRole([5, 6]),
      resolve() {
        return true
      },
    })
  },
})
