import type { Prisma, PrismaClient } from '@prisma/client'
import { chargeQuery, chargeResult } from './readBudget'

export function installReadGuard(prisma: PrismaClient, internalAction?: (params: Prisma.MiddlewareParams) => boolean) {
  const reads = new Set([
    'findUnique', 'findUniqueOrThrow', 'findFirst', 'findFirstOrThrow',
    'findMany', 'aggregate', 'count', 'groupBy',
  ])
  prisma.$use(async (params, next) => {
    if (internalAction?.(params)) return next(params)
    if (!reads.has(params.action)) {
      throw new Error('Tryb demo: tylko odczyt danych.')
    }
    chargeQuery()
    if (params.action === 'findMany') {
      const MAX_ROWS = 1000
      const take = params.args?.take
      if (take != null && (!Number.isInteger(take) || Math.abs(take) > MAX_ROWS)) {
        throw new Error('Demo row limit exceeded')
      }
      if (take == null) {
        params.args = { ...params.args, take: MAX_ROWS + 1 }
        const rows = await next(params)
        if (rows.length > MAX_ROWS) throw new Error('Demo row limit exceeded; narrow the search')
        chargeResult(rows)
        return rows
      }
    }
    const result = await next(params)
    chargeResult(result)
    return result
  })
}
