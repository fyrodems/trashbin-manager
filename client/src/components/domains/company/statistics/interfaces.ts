import type { CompanyGarbageGetQuery } from '@/gql/graphql'

export interface Garbage {
  szklo?: number
  bioodpady?: number
  zmieszane?: number
  papier?: number
  metaleITworzywa?: number
}

export interface Dumpster {
  garbage?: Garbage
}

export interface TotalGarbage {
  szklo: number
  bioodpady: number
  zmieszane: number
  papier: number
  metaleITworzywa: number
}

export type CompanyData = NonNullable<NonNullable<NonNullable<CompanyGarbageGetQuery['company']>['garbage']>['get']>

export interface CompanyGarbageProps {
  allGarbage: CompanyData
}
