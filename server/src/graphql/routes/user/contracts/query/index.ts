import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserContractQuery = objectType({
  name: 'UserContractQuery',
  definition() {},
})

export const UserContractQueryExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('contract', {
      type: 'UserContractQuery',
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
