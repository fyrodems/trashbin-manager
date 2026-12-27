import { useMemo } from 'react'
import { Alert, Divider, Spin } from 'antd'
import { UserReportYearlyGarbageLineChart } from '../UserReportYearlyGarbageLineChart/UserReportYearlyGarbageLineChart'
import { UserReportYearlyGarbageTable } from '../UserReportYearlyGarbageTable/UserReportYearlyGarbageTable'
import useGarbageWeight from '../../hooks/useGarbageWeight'
import { DonutChart } from '@/components/domains/common/DonutChart'
import { useFetchGarbageData } from '@/components/domains/common/hooks/useFetchGarbageData'
import { getPreviousMonthGarbage } from '@/utils/months'

export const YearlyStatistics = () => {
  const date = useMemo(() => {
    return {
      startDate: getPreviousMonthGarbage().firstDayLastYear,
      endDate: getPreviousMonthGarbage().today,
    }
  }, [])

  const { garbageData, loading, error } = useFetchGarbageData({ date })
  const actualYearWeights = useGarbageWeight(garbageData?.lineChart)

  if (loading) return <Spin aria-label="Ładowanie raportu" />
  if (error) return <Alert type="error" message="Nie udało się pobrać raportu. Spróbuj ponownie." />

  return (
    <>
      <div>
        {garbageData?.pieChart && (
          <DonutChart chartData={garbageData.pieChart} />
        )}
        <UserReportYearlyGarbageLineChart
          actualYearWeights={actualYearWeights}
        />
      </div>
      <Divider>Zestawienie tabelaryczne</Divider>
      <UserReportYearlyGarbageTable actualYearWeights={actualYearWeights} />
    </>
  )
}
