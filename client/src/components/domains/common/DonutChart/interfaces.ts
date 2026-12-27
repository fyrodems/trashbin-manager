import { type GarbagePieChart } from '@/gql/reportTypes'

export interface DonutChartProps {
  chartData: GarbagePieChart
}

export interface TargetValueRadioChangeEventType {
  value: string
  checked: boolean
}

export interface WidthAndHightObjectType {
  width: number
  height: number
}

export interface ChartDataType {
  type: string
  value: number
}
