import { extendType, inputObjectType } from 'nexus'

export const IsUserExistProps = inputObjectType({
  name: 'IsUserExistProps',
  definition(t) {
    t.nonNull.string('users_login')
  },
})

export const IsUserExist = extendType({
  type: 'UserRecoveryMutation',
  definition(t) {
    t.int('get', {
      args: {
        props: 'IsUserExistProps',
      },
      resolve() {
        // Disabled until recovery is backed by proof, expiry and abuse limits.
        return null
      },
    })
  },
})
