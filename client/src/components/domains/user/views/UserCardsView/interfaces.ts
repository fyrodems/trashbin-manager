import type { CurrentUser1Query } from '@/gql/graphql'

type UserInfo = NonNullable<NonNullable<CurrentUser1Query['user']>['info']>
export type UserCardsViewUserData = NonNullable<UserInfo['get']> | null
