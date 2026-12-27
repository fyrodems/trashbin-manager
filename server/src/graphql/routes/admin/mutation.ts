import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const AdminMutation = objectType({
  name: 'AdminMutation',
  definition() {},
})

/**
 * Add query `user` to base `Query` type
 */
export const AdminMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('admin', {
      type: AdminMutation,
      authorize: hasRole([7]),
      resolve() {
        return true
      },
    })
  },
})
