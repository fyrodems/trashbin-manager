import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserGarbageQuery = objectType({
  name: 'UserGarbageQuery',
  definition() {},
})

export const UserGarbageQueryExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('garbage', {
      type: 'UserGarbageQuery',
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
