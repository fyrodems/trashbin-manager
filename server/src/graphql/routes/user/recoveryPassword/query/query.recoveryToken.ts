import { extendType, inputObjectType, nonNull } from 'nexus'

export const UserIDProps = inputObjectType({
  name: 'UserIDProps',
  definition(t) {
    t.nonNull.int('user_ID')
    t.nonNull.string('user_inputToken')
  },
})

export const UserRecoveryTokenQuery = extendType({
  type: 'UserRecoveryQuery',
  definition(t) {
    t.nullable.boolean('compare', {
      args: {
        props: nonNull('UserIDProps'),
      },
      resolve() {
        return false
      },
    })
  },
})
