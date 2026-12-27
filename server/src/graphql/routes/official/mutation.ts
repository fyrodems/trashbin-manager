import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const OfficialMutation = objectType({
  name: 'OfficialMutation',
  definition() {},
})

export const OfficialMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('official', {
      type: 'OfficialMutation',
      authorize: hasRole([5, 6]),
      resolve() {
        return true
      },
    })
  },
})
