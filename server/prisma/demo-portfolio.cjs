require('dotenv/config')
const { PrismaClient } = require('@prisma/client')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
if (process.env.DEMO_MODE !== 'true') throw new Error('Refusing to seed outside DEMO_MODE')
const prisma = new PrismaClient()
async function main() {
  const statements = readFileSync(join(__dirname, 'postgresql/demo-portfolio.sql'), 'utf8')
    .split('-- seed-statement').slice(1).map(s => s.trim()).filter(Boolean)
  await prisma.$transaction(async tx => {
    for (const statement of statements) await tx.$executeRawUnsafe(statement)
  }, { timeout: 120000 })
  console.log('Portfolio fixtures seeded (no existing records overwritten)')
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => prisma.$disconnect())
