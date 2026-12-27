import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserDumpsterQuery = objectType({
  name: 'UserDumpsterQuery',
  definition() {},
})

export const UserDumpsterQueryExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('dumpster', {
      type: 'UserDumpsterQuery',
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
