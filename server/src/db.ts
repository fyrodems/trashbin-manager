import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

import { installReadGuard } from './api/readGuard'
import { runtimeDatabaseUrl } from './api/runtimeDatabaseUrl'

const prisma = new PrismaClient({ datasourceUrl: runtimeDatabaseUrl() })

// Demo has two independent write barriers: the HTTP operation guard and
// this runtime Prisma client. Migrations and demo seeding use separate
// clients. Raw SQL is intentionally denied, even through $queryRaw.
if (process.env.DEMO_MODE === 'true') installReadGuard(prisma)

export default prisma
