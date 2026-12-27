import { extendType, inputObjectType, nonNull } from 'nexus'

export const UserApplicationCancelMutationProps = inputObjectType({
  name: 'UserApplicationCancelMutationProps',
  definition(t) {
    t.nonNull.int('application_ID')
    t.nonNull.string('applicationCategory')
  },
})

export const UserApplicationCancelMutation = extendType({
  type: 'UserApplicationsMutation',
  definition(t) {
    t.field('cancel', {
      type: 'MutationResponseType',
      args: {
        props: nonNull('UserApplicationCancelMutationProps'),
      },
      async resolve(_parent, { props }, { prisma, user }) {
        if (!user) throw new TypeError('Unauthorized')
        const { application_ID, applicationCategory } = props
        const owner = user.users_ID
        // Couple the pending-state and ownership check to the update itself.
        // Foreign, missing and already-processed IDs all get the same response.
        let count = 0
        switch (applicationCategory) {
          case 'cards':
            count = (await prisma.cards_Applications.updateMany({
              where: { cardsApplications_ID: application_ID, cardsApplications_userID: owner, cardsApplications_statusID: 9 },
              data: { cardsApplications_statusID: 12 },
            })).count
            break
          case 'dumpsters':
            count = (await prisma.dumpsters_Applications.updateMany({
              where: { dumpstersApplications_ID: application_ID, dumpstersApplications_userID: owner, dumpstersApplications_statusID: 9 },
              data: { dumpstersApplications_statusID: 12 },
            })).count
            break
          case 'address':
            count = (await prisma.address_Applications.updateMany({
              where: { addressApplications_ID: application_ID, addressApplications_userID: owner, addressApplications_statusID: 9 },
              data: { addressApplications_statusID: 12 },
            })).count
            break
          case 'personalData':
            count = (await prisma.personalData_Applications.updateMany({
              where: { personalDataApplications_ID: application_ID, personalDataApplications_userID: owner, personalDataApplications_statusID: 9 },
              data: { personalDataApplications_statusID: 12 },
            })).count
            break
        }
        return count === 1
          ? { status: { message: 'Success' } }
          : { status: { message: 'Error', description: 'Application cannot be cancelled' } }
      },
    })
  },
})
