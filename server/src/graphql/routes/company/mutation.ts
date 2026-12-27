import { extendType, objectType } from 'nexus'
import { hasRole } from '@/utils/routeAuth'

export const CompanyMutation = objectType({
  name: 'CompanyMutation',
  definition() {},
})

export const CompanyMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('company', {
      type: 'CompanyMutation',
      authorize: hasRole([9, 10]),
      resolve() {
        return true
      },
    })
  },
})
