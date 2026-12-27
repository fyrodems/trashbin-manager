import { extendType, inputObjectType, nonNull } from 'nexus'

export const ChangePasswordMutationProps = inputObjectType({
  name: 'ChangePasswordMutationProps',
  definition(t) {
    t.nonNull.int('user_ID')
    t.nonNull.string('user_newPassword')
  },
})

export const ChangePasswordMutation = extendType({
  type: 'UserRecoveryMutation',
  definition(t) {
    t.nonNull.field('resetPassword', {
      type: 'MutationResponseType',
      args: {
        props: nonNull('ChangePasswordMutationProps'),
      },
      resolve() {
        // The legacy request lacks proof of recovery-token possession.
        // Fail closed rather than allowing a password change for an arbitrary ID.
        return { status: { message: 'Error', description: 'Password recovery is disabled' } }
      },
    })
  },
})
