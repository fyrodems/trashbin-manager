import { ChartDataTable } from '@/components/ui/ChartDataTable'
/* eslint-disable @typescript-eslint/padding-line-between-statements */
import { useState } from 'react'
// eslint-disable-next-line import/no-extraneous-dependencies
import '@/utils/registerCharts'
import { Line } from 'react-chartjs-2'
import { Radio, type RadioChangeEvent } from 'antd'
import {
  type ActualYearGarbagesWeight,
  type ActualMonthGarbagesWeight,
} from '../../interfaces/userInterfaces'
import { circularMapStartingAtIndex } from '@/utils/functions'
import { useMediaQuery } from '@/utils/useMediaQuery'
import { currentMonthNumber, months } from '@/utils/months'

enum GarbageCategory {
  Metal = 'metaleITworzywa',
  Paper = 'papier',
  Glass = 'szklo',
  Organic = 'bioodpady',
  Mixed = 'zmieszane',
}

type GarbageType =
  | 'Metale i tworzywa'
  | 'Papier'
  | 'Szkło'
  | 'Bioodpady'
  | 'Zmieszane'

interface ChartData {
  garbageType: GarbageType
  month: string
  value: number
}

interface UserReportYearlyGarbageLineChartType {
  actualYearWeights: ActualYearGarbagesWeight
}

export const UserReportYearlyGarbageLineChart: React.FC<
  UserReportYearlyGarbageLineChartType
> = ({ actualYearWeights }) => {
  const [unit, setUnit] = useState('kg')
  const narrow = useMediaQuery('(max-width: 768px)')
  const onChange = ({ target: { value } }: RadioChangeEvent) => {
    setUnit(value as string)
  }

  const monthsInRightOrder = circularMapStartingAtIndex(
    months,
    currentMonthNumber + 1,
    (month) => month
  )

  const garbageCategories = Object.values(GarbageCategory)
  const mapGarbageType = (type: string): GarbageType => {
    switch (type) {
      case GarbageCategory.Metal: {
        return 'Metale i tworzywa'
      }
      case GarbageCategory.Paper: {
        return 'Papier'
      }
      case GarbageCategory.Glass: {
        return 'Szkło'
      }
      case GarbageCategory.Organic: {
        return 'Bioodpady'
      }
      case GarbageCategory.Mixed: {
        return 'Zmieszane'
      }
      default: {
        return 'Zmieszane'
      }
    }
  }

  const data: ChartData[] = garbageCategories.flatMap((garbagesType) =>
    monthsInRightOrder.map((m, idx) => {
      const polishMonths = [
        'Styczeń',
        'Luty',
        'Marzec',
        'Kwiecień',
        'Maj',
        'Czerwiec',
        'Lipiec',
        'Sierpień',
        'Wrzesień',
        'Październik',
        'Listopad',
        'Grudzień',
      ]
      const month = polishMonths[months.indexOf(m)]
      const garbageType = mapGarbageType(garbagesType)
      return {
        garbageType,
        month,
        value:
          actualYearWeights[m as keyof ActualYearGarbagesWeight][
            garbagesType as keyof ActualMonthGarbagesWeight
          ],
      }
    })
  )

  const chartData = data.map((item) => ({
    ...item,
    value: unit === 'g' ? item.value : item.value / (unit === 't' ? 1_000_000 : 1000),
  }))
  const totalWeight = data.reduce((sum, entry) => sum + entry.value, 0)
  const showRadioGroup = totalWeight >= 1_000_000
  const colors = ['#FFE352', '#5278FF', '#257233', '#4e2129', '#2f2f2f']
  const labels = Array.from(new Set(chartData.map(item => item.month)))
  const datasets = garbageCategories.map((category, index) => ({
    label: mapGarbageType(category),
    data: chartData.filter(item => item.garbageType === mapGarbageType(category)).map(item => item.value),
    borderColor: colors[index],
    backgroundColor: colors[index],
    tension: 0.3,
  }))
  return (
    <div
      data-chart-type="line"
      style={{
        marginBottom: '50px',
      }}
    >
      {showRadioGroup && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <span
            style={{ fontSize: '16px', display: 'inline', fontWeight: '400' }}
          >
            Pokaż w:
          </span>
          <Radio.Group
            options={[
              // { label: 'Gramach', value: 'g' },
              { label: 'Kilogramach', value: 'kg' },
              { label: 'Tonach', value: 't' },
            ]}
            onChange={onChange}
            value={unit}
            optionType="button"
          />
        </div>
      )}
      <Line aria-label="Roczna masa odpadów według rodzaju" data={{ labels, datasets }} options={{ animation: false, plugins: { legend: { position: narrow ? 'top' : 'right' } }, scales: { y: { beginAtZero: true, title: { display: true, text: unit } } } }} />
      <ChartDataTable title="Roczna masa odpadów według rodzaju" rowLabel="Miesiąc" labels={labels} series={datasets} unit={unit} />
    </div>
  )
}
