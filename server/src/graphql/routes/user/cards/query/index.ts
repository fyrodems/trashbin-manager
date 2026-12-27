import { extendType, objectType } from 'nexus'
import { loggedIn } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const UserCardQuery = objectType({
  name: 'UserCardQuery',
  definition() {},
})

export const UserCardQueryExtension = extendType({
  type: 'UserQuery',
  definition(t) {
    t.field('card', {
      type: 'UserCardQuery',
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
export * from './query.cardsWithDumpsters'
