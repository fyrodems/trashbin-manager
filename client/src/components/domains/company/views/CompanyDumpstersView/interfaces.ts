import type { CompanyDumpstersGetQuery } from '@/gql/graphql'

export type DumpsterInfoType = NonNullable<NonNullable<NonNullable<CompanyDumpstersGetQuery['company']>['dumpsters']>['get']>[number]
