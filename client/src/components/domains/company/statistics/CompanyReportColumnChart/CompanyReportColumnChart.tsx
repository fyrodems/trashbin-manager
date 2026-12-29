import { ChartDataTable } from '@/components/ui/ChartDataTable'
import { convertWasteMass } from '@/utils/formatters'
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
import '@/utils/registerCharts'
import { Bar } from 'react-chartjs-2'
import { type CompanyGarbageProps, type TotalGarbage } from '../interfaces'
import { getGarbageLabel } from '@/utils/garbage'

export const CompanyReportColumnChart: React.FC<CompanyGarbageProps> = ({
  allGarbage,
}) => {
  const unit = 'kg'

  if (!allGarbage) return null

  const allGarbageEverThrownAway = (): TotalGarbage => {
    let szklo = 0
    let bioodpady = 0
    let zmieszane = 0
    let papier = 0
    let metaleITworzywa = 0

    for (const dumpster of allGarbage) {
      if (dumpster.garbage && typeof dumpster.garbage === 'object') {
        szklo += dumpster.garbage.glass || 0
        bioodpady += dumpster.garbage.bio || 0
        zmieszane += dumpster.garbage.mixed || 0
        papier += dumpster.garbage.paper || 0
        metaleITworzywa += dumpster.garbage.plastic || 0
      }
    }

    const convertGarbage = (value: number) => convertWasteMass(value, unit)

    return {
      metaleITworzywa: convertGarbage(metaleITworzywa),
      papier: convertGarbage(papier),
      szklo: convertGarbage(szklo),
      bioodpady: convertGarbage(bioodpady),
      zmieszane: convertGarbage(zmieszane),
    }
  }

  // Dane do wykresu
  const chartData = Object.entries(allGarbageEverThrownAway()).map(
    ([garbageType, value]) => ({ garbageType, value })
  )

  const garbageColors: Record<string, string> = {
    metaleITworzywa: '#FFE352',
    papier: '#5278FF',
    szklo: '#5F8D4E',
    bioodpady: '#4e2129',
    zmieszane: '#2f2f2f',
  }

  return <><Bar
    aria-label="Masa odpadów według rodzaju"
    data={{
      labels: chartData.map(item => getGarbageLabel(item.garbageType)),
      datasets: [{ data: chartData.map(item => item.value), backgroundColor: chartData.map(item => garbageColors[item.garbageType]) }],
    }}
    options={{ animation: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: item => `${item.parsed.y} ${unit}` } } }, scales: { y: { beginAtZero: true, title: { display: true, text: unit } } } }}
  />
  <ChartDataTable title="Masa odpadów według rodzaju" rowLabel="Frakcja" labels={chartData.map(item => getGarbageLabel(item.garbageType))} series={[{ label: 'Masa', data: chartData.map(item => item.value) }]} unit={unit} />
  </>
}
