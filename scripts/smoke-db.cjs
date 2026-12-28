/* Exercise the runtime read-only Prisma client on a disposable, seeded database. */
const assert = require('node:assert/strict')

assert.equal(process.env.DEMO_MODE, 'true', 'DEMO_MODE required')
const target = new URL(process.env.DATABASE_URL)
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(target.hostname), 'test requires local isolated PostgreSQL')
const prisma = require('../server/dist/src/db.js').default
const { PrismaClient } = require('../server/node_modules/@prisma/client')
const { assertReadOnlyDatabase } = require('../server/dist/src/api/demoDatabase.js')

async function main() {
  try {
    const expected = process.env.SMOKE_EXPECT_PORTFOLIO === '1' ? 156 : 6
    assert.equal(await prisma.users.count(), expected)
    await assert.rejects(async () => prisma.users.updateMany({
      where: { users_ID: -1 }, // No fixture matches even if the guard is broken.
      data: { users_name: 'Unexpected write' },
    }), /Tryb demo: tylko odczyt danych/)
    await assert.rejects(async () => prisma.$queryRaw`SELECT 1`, /Tryb demo: tylko odczyt danych/)
    await assertReadOnlyDatabase()
    const unguarded = new PrismaClient()
    try {
      assert.equal(await unguarded.users.count(), expected)
      await assert.rejects(() => unguarded.users.updateMany({
        where: { users_ID: -1 }, data: { users_name: 'Unexpected write' },
      }), /permission denied|access denied/i)
    } finally { await unguarded.$disconnect() }
    console.log('PASS Prisma and database read-only barriers')
  } finally { await prisma.$disconnect() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
