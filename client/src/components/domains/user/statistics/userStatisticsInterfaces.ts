import { type GarbagePieChart } from '@/gql/reportTypes'

export interface GTypesProps {
  weights: GarbagePieChart
}

export interface GarbageTypes {
  papier: number
  bioodpady: number
  metaleITworzywa: number
  szklo: number
  zmieszane: number
  total: number
}
