import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

/**
 * Route definition
 */

export const SuperOfficialOfficialsQuery = objectType({
  name: 'SuperOfficialOfficialsQuery',
  definition() {},
})

export const SuperOfficialOfficialsQueryExtension = extendType({
  type: 'OfficialQuery',
  definition(t) {
    t.field('officials', {
      type: 'SuperOfficialOfficialsQuery',
      authorize: hasRole([6]),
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
