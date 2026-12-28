import { extendType, inputObjectType, nullable } from 'nexus'
import { hasRole } from '@/utils/routeAuth'
import { cardApplications } from '@/services/official/applications'

export const OfficialApplicationsCardsQueryProps = inputObjectType({
  name: 'OfficialApplicationsCardsQueryProps',
  definition(t) {
    t.string('users_data')
  },
})

export const OfficialApplicationCardsGetQuery = extendType({
  type: 'OfficialApplicationsCardsQuery',
  definition(t) {
    t.list.nonNull.field('get', {
      type: 'NewCardType',
      authorize: hasRole([5, 6]),
      args: {
        props: nullable('OfficialApplicationsCardsQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        return cardApplications(prisma, user, props?.users_data)
      },
    })
  },
})
