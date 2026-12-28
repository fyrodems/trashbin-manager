import { convertWasteMass } from './formatters'

const garbageCategories = [
  'total',
  'papier',
  'bioodpady',
  'metaleITworzywa',
  'szklo',
  'zmieszane',
]

const garbageLabels = [
  'Suma',
  'Papier',
  'Bioodpady',
  'Metale i tworzywa',
  'Szkło',
  'Zmieszane',
]

function getGarbageLabel(garbageCategory: string): string {
  const categoryIndex = garbageCategories.indexOf(garbageCategory)

  return categoryIndex === -1
    ? 'Nieznana kategoria'
    : garbageLabels[categoryIndex]
}

export { garbageCategories, getGarbageLabel }

export const garbageUnitConverter = (unit: string, value: number) => convertWasteMass(value, unit)
