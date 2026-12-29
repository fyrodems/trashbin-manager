/** Validate calendar days, not local-time instants; YYYY-MM-DD is unambiguous. */
export function isCalendarDay(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isCalendarRange(from?: string, to?: string): boolean {
  return isCalendarDay(from) && isCalendarDay(to) && from <= to
}
