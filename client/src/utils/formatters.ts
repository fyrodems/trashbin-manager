// Calendar dates use UTC consistently; form values and GraphQL arguments are unchanged.
export function formatDate(value: string | null | undefined): string {
  if (!value) return 'Brak danych'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Brak danych'
  return [String(date.getUTCDate()).padStart(2, '0'), String(date.getUTCMonth() + 1).padStart(2, '0'), date.getUTCFullYear()].join('.')
}

export function formatNumber(value: number, precision = 0): string {
  return Number.isFinite(value) ? new Intl.NumberFormat('pl-PL', { minimumFractionDigits: precision, maximumFractionDigits: precision }).format(value) : 'Brak danych'
}

export function convertWasteMass(value: number, unit: string): number {
  const scale = unit === 'g' ? 1 : unit === 'kg' ? 1000 : unit === 't' ? 1_000_000 : undefined
  return scale === undefined ? value : Number((value / scale).toFixed(2))
}

export function formatWasteMass(value: number, unit: 'g' | 'kg' | 't'): string {
  return Number.isFinite(value) ? `${formatNumber(convertWasteMass(value, unit), unit === 'g' ? 0 : 2)} ${unit}` : 'Brak danych'
}
