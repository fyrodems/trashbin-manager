// Disposable synthetic workload only. Never run on hosted demo or real data.
const assert = require('node:assert/strict')
const { PrismaClient } = require('../server/node_modules/@prisma/client')
assert.equal(process.env.DEMO_MODE, 'true')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(process.env.DATABASE_URL).hostname))
const prisma = new PrismaClient()
const rollback = Symbol('rollback')
const summary = (label, result) => {
  const plan = result[0]['QUERY PLAN'][0]
  const nodes = []
  const visit = node => { nodes.push([node['Node Type'], node['Index Name']].filter(Boolean).join(': ')); (node.Plans || []).forEach(visit) }
  visit(plan.Plan)
  console.log(JSON.stringify({ label, nodes, actualRows: plan.Plan['Actual Rows'], executionMs: plan['Execution Time'], sharedHits: plan.Plan['Shared Hit Blocks'], sharedReads: plan.Plan['Shared Read Blocks'] }))
}
async function main() {
  try {
    await prisma.$transaction(async tx => {
      // Highly skewed synthetic tenant dataset; only a small fraction belongs to resident 4.
      await tx.$executeRaw`INSERT INTO "Garbage" ("garbage_ID","garbage_usersID","garbage_dumpsterID","garbage_typeID","garbage_weight","garbage_date","garbage_cardID")
        SELECT 10000+i, 9, 1, 11+i%5, 1.5, now() - (i%365)*interval '1 day', 9 FROM generate_series(1,20000) AS i`
      await tx.$executeRaw`INSERT INTO "Users_Address" ("usersAddress_ID","usersAddress_userID","usersAddress_street","usersAddress_houseNumber","usersAddress_postCode","usersAddress_city","usersAddress_typeID","usersAddress_communityID","usersAddress_statusID")
        SELECT 10000+i, 9, 'Synthetic','1','00-000','Synthetic',25,2,24 FROM generate_series(1,10000) AS i`
      await tx.$executeRaw`ANALYZE "Garbage"`
      await tx.$executeRaw`ANALYZE "Users_Address"`
      const addresses = () => tx.$queryRaw`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT * FROM "Users_Address" WHERE "usersAddress_userID"=4 AND "usersAddress_statusID"=24 AND "usersAddress_communityID"=1 ORDER BY "usersAddress_ID" LIMIT 101`
      const report = () => tx.$queryRaw`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT "garbage_date","garbage_typeID",SUM("garbage_weight") FROM "Garbage"
        WHERE "garbage_usersID"=4 AND "garbage_date" >= now()-interval '30 days' AND "garbage_date" <= now()
        GROUP BY "garbage_date","garbage_typeID" ORDER BY "garbage_date","garbage_typeID" LIMIT 5001`
      summary('selected-addresses-indexed', await addresses())
      summary('resident-report-indexed', await report())
      // Contrast with forced sequential scan, not a historical benchmark.
      await tx.$executeRaw`SET LOCAL enable_indexscan = off`
      await tx.$executeRaw`SET LOCAL enable_bitmapscan = off`
      await tx.$executeRaw`SET LOCAL enable_indexonlyscan = off`
      summary('selected-addresses-sequential', await addresses())
      summary('resident-report-sequential', await report())
      throw rollback
    }, { timeout: 30000 })
  } catch (error) { if (error !== rollback) throw error }
}
main().catch(error => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())
