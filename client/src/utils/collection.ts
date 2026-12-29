/** Filter first, then clamp the requested page to the current result set. */
export function paginate<T>(items: readonly T[], requestedPage: number, pageSize: number) {
  const page = Math.max(1, Math.min(requestedPage, Math.ceil(items.length / pageSize)))
  return { page, total: items.length, items: items.slice((page - 1) * pageSize, page * pageSize) }
}

type Fraction = 'paper' | 'plastic' | 'glass' | 'bio' | 'mixed'
/** Sum raw grams before conversion/rounding; null fractions contribute zero. */
export function sumWaste(rows: readonly { garbage?: Partial<Record<Fraction, number | null>> | null }[]) {
  const totals: Record<Fraction, number> = { paper: 0, plastic: 0, glass: 0, bio: 0, mixed: 0 }
  for (const { garbage } of rows) for (const key of Object.keys(totals) as Fraction[]) totals[key] += garbage?.[key] ?? 0
  return totals
}
