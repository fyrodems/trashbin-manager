import { extendType, objectType } from 'nexus'

export const AdminQuery = objectType({
  name: 'AdminQuery',
  definition() {},
})

/**
 * Add query `admin` to base `Query` type
 */
export const AdminQueryExtension = extendType({
  type: 'Query',
  definition(t) {
    t.field('admin', {
      type: 'AdminQuery',
      authorize: (_parent, _args, { user }) => Boolean(user && [7].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
