/* eslint-disable import/no-extraneous-dependencies */
import React, { useState } from 'react'
import '@/utils/registerCharts'
import { Doughnut } from 'react-chartjs-2'
import { Radio, type RadioChangeEvent } from 'antd'
import {
  type DonutChartProps,
  type TargetValueRadioChangeEventType,
} from './interfaces'
import { formatNumber } from '@/utils/formatters'
import { garbageUnitConverter } from '@/utils/garbage'

export const DonutChart: React.FC<DonutChartProps> = ({ chartData }) => {
  const [unit, setUnit] = useState<string>('kg')

  const onChange = (event: RadioChangeEvent) => {
    const { value } = event.target as TargetValueRadioChangeEventType
    setUnit(value)
  }

  const data = chartData.garbageTypes.map(({ type, mass }) => {
    return {
      type,
      value: garbageUnitConverter(unit, mass),
    }
  })

  const colorsMap = chartData.garbageTypes.map(({ color }) => color)

  // Pokaż Radio.Group, jeśli jednostka to 't' lub waga jest większa lub równa 1 000 kg
  const shouldShowRadioGroup = unit === 't' || chartData.total >= 1_000_000

  return (
    <div
      data-chart-type="donut"
    >
      {shouldShowRadioGroup && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
          }}
        >
          <span
            style={{ fontSize: '16px', display: 'inline', fontWeight: '400' }}
          >
            Pokaż w:
          </span>
          <Radio.Group
            options={[
              { label: 'Kilogramach', value: 'kg' },
              { label: 'Tonach', value: 't' },
            ]}
            onChange={onChange}
            value={unit}
            optionType="button"
          />
        </div>
      )}

      <div style={{ position: 'relative', height: 245 }}>
        <Doughnut aria-label="Udział poszczególnych rodzajów odpadów" data={{
        labels: data.map(item => item.type),
        datasets: [{ data: data.map(item => item.value), backgroundColor: colorsMap }],
      }} options={{ animation: false, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom' } } }} />
      </div>
      <p style={{ textAlign: 'center' }}>Suma: {formatNumber(garbageUnitConverter(unit, chartData.total), 2)} {unit}</p>
      <details>
        <summary>Pokaż wartości według frakcji</summary>
        <dl>{data.map(item => <React.Fragment key={item.type}>
          <dt>{item.type}</dt><dd>{formatNumber(item.value, 2)} {unit}</dd>
        </React.Fragment>)}</dl>
      </details>
    </div>
  )
}
