import { extendType, objectType } from 'nexus'

export const CompanyMutation = objectType({
  name: 'CompanyMutation',
  definition() {},
})

export const CompanyMutationExtension = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('company', {
      type: 'CompanyMutation',
      authorize: (_parent, _args, { user }) => Boolean(user && [9, 10].includes(user.users_typeID)),
      resolve() {
        return true
      },
    })
  },
})
