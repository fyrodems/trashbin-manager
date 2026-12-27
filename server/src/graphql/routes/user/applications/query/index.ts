import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserApplicationsQuery = objectType({
  name: 'UserApplicationsQuery',
  definition() {},
})

export const UserApplicationsExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('applications', {
      type: 'UserApplicationsQuery',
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
export * from './query.get'
