import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

import { chargeQuery, chargeResult } from './api/readBudget'
import { runtimeDatabaseUrl } from './api/runtimeDatabaseUrl'

const prisma = new PrismaClient({ datasourceUrl: runtimeDatabaseUrl() })

// Demo has two independent write barriers: the HTTP operation guard and
// this runtime Prisma client. Migrations and demo seeding use separate
// clients. Raw SQL is intentionally denied, even through $queryRaw.
if (process.env.DEMO_MODE === 'true') {
  const reads = new Set([
    'findUnique', 'findUniqueOrThrow', 'findFirst', 'findFirstOrThrow',
    'findMany', 'aggregate', 'count', 'groupBy',
  ])
  prisma.$use(async (params, next) => {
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

export default prisma
