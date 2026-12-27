import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserDumpstersMutation = objectType({
  name: 'UserDumpstersMutation',
  definition() {},
})

export const UserDumpstersMutationExtension = extendType({
  type: 'UserMutation',
  definition(t) {
    t.field('dumpsters', {
      type: 'UserDumpstersMutation',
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
export * from './mutation.add'
export * from './mutation.delete'
