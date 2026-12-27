/* Exercise the runtime read-only Prisma client on a disposable, seeded database. */
const assert = require('node:assert/strict')

assert.equal(process.env.DEMO_MODE, 'true', 'DEMO_MODE required')
const target = new URL(process.env.DATABASE_URL)
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(target.hostname), 'test requires local isolated PostgreSQL')
const prisma = require('../server/dist/src/db.js').default

async function main() {
  try {
    assert.equal(await prisma.users.count(), 6)
    await assert.rejects(async () => prisma.users.updateMany({
      where: { users_ID: -1 }, // No fixture matches even if the guard is broken.
      data: { users_name: 'Unexpected write' },
    }), /Tryb demo: tylko odczyt danych/)
    await assert.rejects(async () => prisma.$queryRaw`SELECT 1`, /Tryb demo: tylko odczyt danych/)
    console.log('PASS Prisma read-only middleware')
  } finally { await prisma.$disconnect() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
