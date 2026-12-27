import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserApplicationsMutation = objectType({
  name: 'UserApplicationsMutation',
  definition() {},
})

export const UserDApplicationsutationExtension = extendType({
  type: 'UserMutation',
  definition(t) {
    t.field('applications', {
      type: 'UserApplicationsMutation',
      authorize: loggedIn(),
      resolve() {
        return true
      },
    })
  },
})

/**
 * Exports
 */
export * from './mutation.cancel'
