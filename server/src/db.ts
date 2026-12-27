import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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
        return rows
      }
    }
    return next(params)
  })
}

export default prisma
