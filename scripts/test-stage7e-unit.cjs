const assert = require('node:assert/strict')
const { test } = require('node:test')
const { paginate, sumWaste } = require('../client/src/utils/collection.ts')

test('paging clamps to the filtered result set, including empty and last pages', () => {
  assert.deepEqual(paginate([], 5, 3), { page: 1, total: 0, items: [] })
  assert.deepEqual(paginate([1, 2, 3, 4], 20, 3), { page: 2, total: 4, items: [4] })
  assert.deepEqual(paginate([1, 2, 3, 4], 0, 3), { page: 1, total: 4, items: [1, 2, 3] })
  assert.deepEqual(paginate([1], 2, 3), { page: 1, total: 1, items: [1] })
})
test('waste reports sum raw fractions without per-shelter rounding or input mutation', () => {
  const rows = Object.freeze([{ garbage: Object.freeze({ paper: 12.5, mixed: 0, bio: null }) }, { garbage: { paper: 0.5, plastic: 1, glass: 100.25 } }, { garbage: null }])
  assert.deepEqual(sumWaste(rows), { paper: 13, plastic: 1, glass: 100.25, bio: 0, mixed: 0 })
  assert.deepEqual(sumWaste([]), { paper: 0, plastic: 0, glass: 0, bio: 0, mixed: 0 })
})

const { isCalendarRange, isCalendarDay } = require('../client/src/utils/calendarRange.ts')
test('report ranges are inclusive calendar days and reject impossible or reversed dates', () => {
  assert.ok(isCalendarRange('2024-02-29', '2024-02-29'))
  assert.equal(isCalendarDay('2025-02-29'), false)
  assert.equal(isCalendarDay('01-02-2020'), false)
  assert.equal(isCalendarRange('2026-03-29', '2026-03-28'), false)
  assert.ok(isCalendarRange('2026-03-28', '2026-03-29'))
})
