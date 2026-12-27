import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserAddressInfoQuery = objectType({
  name: 'UserAddressInfoQuery',
  definition() {},
})

export const UserAddressInfoQueryExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('addressInfo', {
      type: 'UserAddressInfoQuery',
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
