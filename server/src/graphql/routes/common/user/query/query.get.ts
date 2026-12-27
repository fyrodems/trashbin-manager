import { extendType, inputObjectType, nullable } from 'nexus'

export const CommonUserDataGetQueryProps = inputObjectType({
  name: 'CommonUserDataGetQueryProps',
  definition(t) {
    t.nonNull.int('users_ID')
  },
})

export const CommonUserDataGetQuery = extendType({
  type: 'CommonUserQuery',
  definition(t) {
    t.nonNull.field('get', {
      type: 'CommonUserDataGetQueryType',
      args: {
        props: nullable('CommonUserDataGetQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        // This lookup is used by housing associations to label their rented
        // access cards. An arbitrary resident ID is not authorization.
        if (!user || user.users_typeID !== 10 || !props) {
          throw new TypeError('Unauthorized')
        }
        const selectedUser = await prisma.users.findFirst({
          where: {
            users_ID: props.users_ID,
            users_typeID: 4,
            OR: [
              { HousingAssociationOccupantOccupant: { some: {
                housingAssociationOccupant_associationID: user.users_ID,
                housingAssociationOccupant_statusID: 22,
              } } },
              { UsersCardsRenter: { some: {
                usersCards_userID: user.users_ID,
                usersCards_statusID: 4,
              } } },
            ],
          },
        })
        if (!selectedUser) throw new TypeError('Unauthorized')
        return { basicInfo: selectedUser }
      },
    })
  },
})
