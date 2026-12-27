import type { UserGarbageGetQuery, UserCardsInfoQuery } from './graphql'

type GarbageQuery = NonNullable<NonNullable<UserGarbageGetQuery['user']>['garbage']>
export type GarbageReport = NonNullable<GarbageQuery['get']>['result']
export type GarbagePieChart = GarbageReport['pieChart']
export type GarbageLineEntry = GarbageReport['lineChart'][number]

type CardQuery = NonNullable<NonNullable<UserCardsInfoQuery['user']>['card']>
export type CardPreview = NonNullable<CardQuery['cardsAndDumpsters']>[number]
