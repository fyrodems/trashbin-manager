import {
  type GarbagePieChart,
  type GarbageLineEntry,
  type CardPreview,
} from '@/gql/reportTypes'

export interface UserCardsPreviewProps {
  cards: CardPreview[]
}

export interface UserReportForLast30DaysGarbageDonutChartProps {
  last30DaysGarbages: GarbagePieChart
}

export interface UserReportForLast30DaysGarbageLineChartProps {
  last30DaysGarbages: GarbageLineEntry[]
}

export interface GarbageData {
  id: string
  week: number
  value: number
  year: number
}
