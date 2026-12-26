import { extendType, objectType } from 'nexus'

export const OfficialQuery = objectType({
  name: 'OfficialQuery',
  definition() {},
})

/**
 * Add query `official` to base `Query` type
 */
export const OfficialQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('official', {
      type: 'OfficialQuery',
      authorize: (_parent, _args, { user }) => Boolean(user && [5, 6].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
