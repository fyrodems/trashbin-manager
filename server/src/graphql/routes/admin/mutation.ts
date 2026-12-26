import { extendType, objectType } from 'nexus'

export const AdminMutation = objectType({
  name: 'AdminMutation',
  definition() {},
})

/**
 * Add query `user` to base `Query` type
 */
export const AdminMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('admin', {
      type: AdminMutation,
      authorize: (_parent, _args, { user }) => Boolean(user && [7].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
