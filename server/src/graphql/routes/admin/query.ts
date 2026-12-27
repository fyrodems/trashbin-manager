import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const AdminQuery = objectType({
  name: 'AdminQuery',
  definition() {},
})

/**
 * Add query `admin` to base `Query` type
 */
export const AdminQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('admin', {
      type: 'AdminQuery',
      authorize: hasRole([7]),
      resolve() {
        return true
      },
    })
  },
})
