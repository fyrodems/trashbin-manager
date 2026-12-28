import { Card, Statistic, type StatisticProps } from 'antd'

export function StatCard({ className, ...statistic }: StatisticProps & { className?: string }) {
  return <Card className={className}><Statistic groupSeparator=" " decimalSeparator="," {...statistic} /></Card>
}
