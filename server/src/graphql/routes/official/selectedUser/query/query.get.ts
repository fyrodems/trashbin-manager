import { extendType, inputObjectType, objectType, nullable } from 'nexus'
import { selectedUserData } from '@/services/official/selectedUser'

export const OfficialSelectedUserDataGetQueryResult = objectType({
  name: 'OfficialSelectedUserDataGetQueryResult',
  definition() {},
})

export const OfficialSelectedUserDataGetQueryExtension = extendType({
  type: 'OfficialSelectedUserDataQuery',
  definition(t) {
    t.field('get', {
      type: 'OfficialSelectedUserDataGetQueryResult',
      args: {
        props: nullable('OfficialSelectedUserDataGetQueryProps'),
      },
      resolve() {
        return true
      },
    })
  },
})

export const OfficialSelectedUserDataGetQueryProps = inputObjectType({
  name: 'OfficialSelectedUserDataGetQueryProps',
  definition(t) {
    t.nonNull.int('users_ID')
    t.int('addressLimit', { description: 'Optional explicit address page size (1–100)' })
    t.int('addressOffset', { description: 'Address page offset (0–10000)' })
  },
})

export const OfficialSelectedUserDataGetQueryResultUsage = extendType({
  type: 'OfficialSelectedUserDataGetQueryResult',
  definition(t) {
    t.nonNull.field('result', {
      type: 'OfficialSelectedUserDataType',
      args: {
        props: nullable('OfficialSelectedUserDataGetQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return selectedUserData(prisma, user, props?.users_ID, props)
      },
    })
  },
})
