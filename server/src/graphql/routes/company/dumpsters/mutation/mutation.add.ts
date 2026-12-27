import { extendType, inputObjectType, nonNull } from 'nexus'

export const CompanyDumpstersAddMutationProps = inputObjectType({
  name: 'CompanyDumpstersAddMutationProps',
  definition(t) {
    t.nonNull.int('card_ID')
    t.nonNull.int('dumpster_ID')
    t.nonNull.int('user_ID')
  },
})

export const CompanyDumpstersAddMutation = extendType({
  type: 'CompanyDumpstersMutation',
  definition(t) {
    t.field('add', {
      type: 'MutationResponseType',
      args: {
        props: nonNull('CompanyDumpstersAddMutationProps'),
      },
      async resolve(_parent, { props }, { prisma, user }) {
        const { card_ID, dumpster_ID, user_ID } = props
        if (!user || user_ID !== user.users_ID) throw new TypeError('Unauthorized')
        if (!(await prisma.dumpster_Owners.findFirst({
          where: {
            dumpsterOwners_ownerID: user.users_ID,
            dumpsterOwners_dumpsterID: dumpster_ID,
            dumpsterOwners_statusID: 17,
          },
        }))) throw new TypeError('Unauthorized')
        try {
          // sprawdzamy, czy jest juz takie polaczenie, a jak nie, to je dodajemy
          const card = await prisma.users_Cards.findUnique({
            where: {
              usersCards_ID: card_ID,
              usersCards_userID: user.users_ID,
            },
          })
          if (!card) throw new TypeError('Unauthorized')
          const dumpstersIDs: string = card.usersCards_dumpstersIDs ?? ''
          const dumpstersArray: string[] = dumpstersIDs.split(';')
          const connectedDumpsters = dumpstersArray
            .map(Number)
            .filter((id) => id !== 0)
          if (!connectedDumpsters.includes(dumpster_ID)) {
            connectedDumpsters.push(dumpster_ID)
            const newDumpstersIDs = connectedDumpsters
              .toString()
              .replace(/,/g, ';')
            await prisma.users_Cards.update({
              where: {
                usersCards_ID: card_ID,
              usersCards_userID: user.users_ID,
              },
              data: {
                usersCards_dumpstersIDs: newDumpstersIDs,
              },
            })

            return {
              status: {
                message: 'Success',
              },
            }
          }

          return {
            status: {
              message: 'Error',
              description: 'Connection exists',
            },
          }
        } catch {
          return {
            status: {
              message: 'Error',
              description: 'Error while adding dumpster',
            },
          }
        }
      },
    })
  },
})
