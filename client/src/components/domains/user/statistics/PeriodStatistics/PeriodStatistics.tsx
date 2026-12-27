import { useState } from 'react'
import { Alert } from 'antd'
import { type FetchDateType } from '../interfaces/StatisticInterfaces'
import { useFetchGarbageData } from '@/components/domains/common/hooks/useFetchGarbageData'
import { DonutChart } from '@/components/domains/common/DonutChart'
import { PeriodPicker } from '@/components/domains/common/PeriodPicker/PeriodPicker'

export const PeriodStatistics = () => {
  const [date, setDate] = useState<FetchDateType | null>(null)

  const { garbageData, loading, error } = useFetchGarbageData({
    date,
  })

  return (
    <>
      <PeriodPicker setDate={setDate} loading={loading} />
      {error && <Alert type="error" message="Nie udało się pobrać raportu. Spróbuj ponownie." />}
      {garbageData?.pieChart && <DonutChart chartData={garbageData.pieChart} />}
    </>
  )
}
