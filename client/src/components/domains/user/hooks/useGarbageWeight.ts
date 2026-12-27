import { useMemo } from 'react'
import type { GarbageLineEntry } from '@/gql/reportTypes'
import type { ActualMonthGarbagesWeight, ActualYearGarbagesWeight } from '../interfaces/userInterfaces'

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const
const categories: Readonly<Record<number, keyof Omit<ActualMonthGarbagesWeight, 'total'>>> = {
  11: 'papier', 12: 'bioodpady', 13: 'metaleITworzywa', 14: 'szklo', 15: 'zmieszane',
}
const emptyWeights = (): ActualMonthGarbagesWeight => ({
  papier: 0, bioodpady: 0, metaleITworzywa: 0, szklo: 0, zmieszane: 0, total: 0,
})

export function calculateMonthlyWeights(entries: readonly GarbageLineEntry[]): ActualYearGarbagesWeight {
  const weights: ActualYearGarbagesWeight = {
    January: emptyWeights(), February: emptyWeights(), March: emptyWeights(),
    April: emptyWeights(), May: emptyWeights(), June: emptyWeights(),
    July: emptyWeights(), August: emptyWeights(), September: emptyWeights(),
    October: emptyWeights(), November: emptyWeights(), December: emptyWeights(),
  }
  for (const entry of entries) {
    const month = months[entry.monthIndex - 1]
    const category = categories[entry.garbage_typeID]
    if (!month || !category) continue
    weights[month][category] += entry.garbage_sum
    weights[month].total += entry.garbage_sum
  }
  return weights
}

export default function useGarbageWeight(entries: readonly GarbageLineEntry[] | undefined) {
  return useMemo(() => calculateMonthlyWeights(entries ?? []), [entries])
}
