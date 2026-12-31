const assert = require('node:assert/strict')
const { test } = require('node:test')
const { parseReportRange, companyWasteReport, residentWasteReport } = require('../server/dist/src/services/reports/waste.js')

const actor = { users_ID: 9, users_typeID: 9 }
const props = { company_ID: 9, garbage_dateFrom: '2025-01-01', garbage_dateTo: '2025-12-31' }
const group = (ids, weight) => ({ ...ids, _sum: { garbage_weight: weight } })

test('report date range validates before any database read', async () => {
  assert.throws(() => parseReportRange('invalid', '2025-01-01'), /Invalid date range/)
  assert.throws(() => parseReportRange('2025-02-01', '2025-01-01'), /Invalid date range/)
  assert.deepEqual(parseReportRange(undefined, undefined, 0), { gte: new Date(0), lte: new Date(0) })
  await assert.rejects(companyWasteReport({}, actor, { ...props, garbage_dateFrom: 'bad' }), /Invalid date range/)
  await assert.rejects(residentWasteReport({}, actor, { garbage_startDate: 'bad' }), /Invalid date range/)
})

test('company report checks identity and role before querying ownership', async () => {
  await assert.rejects(companyWasteReport({}, actor, { ...props, company_ID: 10 }), /Unauthorized/)
  await assert.rejects(companyWasteReport({}, { ...actor, users_typeID: 4 }, props), /Unauthorized/)
  await assert.rejects(companyWasteReport({}, null, props), /Unauthorized/)
  await assert.rejects(companyWasteReport({}, actor, null), /Unauthorized/)
})

test('company aggregation scopes ownership, deduplicates shelters and preserves fractions and zero reports', async () => {
  let calls = 0
  const prisma = {
    dumpster_Owners: { findMany: async args => {
      assert.deepEqual(args.where, { dumpsterOwners_ownerID: 9, dumpsterOwners_statusID: 17 })
      assert.deepEqual(args.select, { dumpsterOwners_dumpsterID: true })
      return [1, 1, 2].map(dumpsterOwners_dumpsterID => ({ dumpsterOwners_dumpsterID }))
    } },
    garbage: { groupBy: async args => {
      calls++
      assert.deepEqual(args.by, ['garbage_dumpsterID', 'garbage_typeID'])
      assert.deepEqual(args.where.garbage_dumpsterID.in, [1, 2])
      assert.equal(args.take, 5001)
      assert.deepEqual(args._sum, { garbage_weight: true })
      return [group({ garbage_dumpsterID: 1, garbage_typeID: 11 }, 1234.5)]
    } },
  }
  assert.deepEqual(await companyWasteReport(prisma, actor, props), [
    { dumpsterID: 1, garbage: { paper: 1234.5, glass: 0, plastic: 0, bio: 0, mixed: 0 } },
    { dumpsterID: 2, garbage: { paper: 0, glass: 0, plastic: 0, bio: 0, mixed: 0 } },
  ])
  assert.equal(calls, 1)
  assert.deepEqual(await companyWasteReport({ dumpster_Owners: { findMany: async () => [] } }, actor, props), [])
})

test('resident report uses actor id, UTC days and stable category ids rather than label strings', async () => {
  const prisma = {
    garbage: { groupBy: async args => {
      assert.equal(args.where.garbage_usersID, 4)
      assert.equal(args.take, 5001)
      return [
        group({ garbage_date: new Date('2025-03-01T10:00:00Z'), garbage_typeID: 11 }, 1.5),
        group({ garbage_date: new Date('2025-03-01T12:00:00Z'), garbage_typeID: 11 }, 2.25),
        group({ garbage_date: new Date('2025-03-02T00:00:00Z'), garbage_typeID: 13 }, 1.5),
      ]
    } },
    type: { findMany: async args => {
      assert.deepEqual(args.where.type_ID.in, [11, 13])
      return [{ type_ID: 11, type_name: 'Papier (zmieniona etykieta)' }, { type_ID: 13, type_name: 'metale' }]
    } },
  }
  const result = await residentWasteReport(prisma, { users_ID: 4, users_typeID: 4 }, {})
  assert.equal(result.pieChart.total, 5.25)
  assert.equal(result.pieChart.garbageTypes.find(item => item.typeID === 11).mass, 3.75)
  assert.equal(result.lineChart.length, 2)
  assert.deepEqual(result.lineChart[0], {
    monthIndex: 3, month: 'Marzec', garbage_sum: 3.75, waste_name: 'Papier (zmieniona etykieta)',
    garbage_typeID: 11, garbage_fullDate: '2025-03-01T00:00:00.000Z',
  })
})

test('reports fail closed rather than returning truncated or unrecognized totals', async () => {
  const rows = new Array(5001).fill({})
  const prisma = { garbage: { groupBy: async () => rows }, dumpster_Owners: { findMany: async () => [{ dumpsterOwners_dumpsterID: 1 }] } }
  await assert.rejects(companyWasteReport(prisma, actor, props), /Report limit exceeded/)
  await assert.rejects(residentWasteReport(prisma, actor, {}), /Report limit exceeded/)
  prisma.garbage.groupBy = async () => [group({ garbage_dumpsterID: 1, garbage_typeID: 42 }, 10)]
  await assert.rejects(companyWasteReport(prisma, actor, props), /Unsupported waste category/)
})

test('rolling synthetic dates stay current after six months, without shifting ordinary rows', async () => {
  const { reportWindows } = require('../server/dist/src/services/reports/waste.js')
  const anchor = new Date('2026-01-01T00:00:00Z')
  const now = new Date('2026-07-01T12:00:00Z').getTime()
  const range = parseReportRange('2026-07-01', '2026-07-01')
  const db = { garbage: { findUnique: async () => ({ garbage_date: anchor }) } }
  const windows = await reportWindows(db, range, true, now)
  assert.equal(windows.length, 2)
  assert.deepEqual(windows[0].where.garbage_date, range)
  assert.ok(windows[0].where.NOT)
  assert.equal(windows[1].where.garbage_date.gte.toISOString(), anchor.toISOString())
  assert.equal(windows[1].where.garbage_date.lte.toISOString(), anchor.toISOString())
  assert.equal(new Date(anchor.getTime()+windows[1].offset).toISOString(), '2026-07-01T00:00:00.000Z')
  assert.deepEqual(await reportWindows({}, range, false, now), [{ where: {garbage_date:range},offset:0 }])
})
