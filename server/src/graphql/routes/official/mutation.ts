import { extendType, objectType } from 'nexus'

export const OfficialMutation = objectType({
  name: 'OfficialMutation',
  definition() {},
})

export const OfficialMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('official', {
      type: 'OfficialMutation',
      authorize: (_parent, _args, { user }) => Boolean(user && [5, 6].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
