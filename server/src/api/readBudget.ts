import { AsyncLocalStorage } from 'node:async_hooks'

const MAX_QUERIES = 64
const MAX_ROWS = 12000
const MAX_DURATION_MS = 10000
const storage = new AsyncLocalStorage<{ queries: number; rows: number; expires: number }>()

export function withReadBudget<T>(fn: () => T): T {
  return storage.run({ queries: 0, rows: 0, expires: Date.now() + MAX_DURATION_MS }, fn)
}

export function chargeQuery() {
  const budget = storage.getStore()
  if (budget && (++budget.queries > MAX_QUERIES || Date.now() > budget.expires)) {
    throw new Error('Demo database query budget exceeded')
  }
}

export function chargeResult(result: unknown) {
  const budget = storage.getStore()
  if (!budget) return
  // Count nested records as well as root records. Dates and scalar values
  // aren't rows. Explicit nested relation caps are applied before fetching.
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      budget.rows += value.length
      if (budget.rows > MAX_ROWS) throw new Error('Demo database row budget exceeded')
      for (const entry of value) walk(entry)
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      for (const entry of Object.values(value)) walk(entry)
    }
  }
  if (result && !Array.isArray(result)) budget.rows++
  walk(result)
  if (budget.rows > MAX_ROWS) throw new Error('Demo database row budget exceeded')
}
