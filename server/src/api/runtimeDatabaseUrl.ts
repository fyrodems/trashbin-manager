/** Prisma 5.4.1 forwards PostgreSQL startup options; verified in DB smoke. */
export function runtimeDatabaseUrl() {
  const raw = process.env.DATABASE_URL
  if (process.env.DEMO_MODE !== 'true' || !raw) return raw
  const url = new URL(raw)
  const options = url.searchParams.get('options')
  // Preserve provider routing options, but enforce these last.
  url.searchParams.set('options', [options, '-c statement_timeout=3000 -c lock_timeout=1000'].filter(Boolean).join(' '))
  url.searchParams.set('pool_timeout', '5')
  const existingLimit = Number(url.searchParams.get('connection_limit'))
  url.searchParams.set('connection_limit', String(Number.isInteger(existingLimit) && existingLimit > 0 ? Math.min(existingLimit, 5) : 5))
  return url.toString()
}
