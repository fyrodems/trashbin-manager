import { extendType, objectType } from 'nexus'

export const CompanyQuery = objectType({
  name: 'CompanyQuery',
  definition() {},
})

/**
 * Add query `company` to base `Query` type
 */
export const CompanyQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('company', {
      type: 'CompanyQuery',
      authorize: (_parent, _args, { user }) => Boolean(user && [9, 10].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
