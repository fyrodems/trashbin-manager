import type { Prisma, Users } from '@prisma/client'

type Actor = Pick<Users, 'users_ID' | 'users_typeID'>
const MAX_REPORT_GROUPS = 5000

const categories = [
  { type: 'Metale i tworzywa', typeID: 13, key: 'plastic', color: '#FFE352' },
  { type: 'Papier', typeID: 11, key: 'paper', color: '#5278FF' },
  { type: 'Szkło', typeID: 14, key: 'glass', color: '#5F8D4E' },
  { type: 'Bioodpady', typeID: 12, key: 'bio', color: '#4e2129' },
  { type: 'Odpady zmieszane', typeID: 15, key: 'mixed', color: '#2f2f2f' },
] as const
const categoryById = new Map<number, typeof categories[number]>(categories.map(category => [category.typeID, category]))
const polishMonths = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień',
]

export function parseReportRange(from: string | null | undefined, to: string | null | undefined, now = Date.now()) {
  const gte = new Date(from ?? 0)
  const lte = new Date(to ?? now)
  if (!Number.isFinite(gte.getTime()) || !Number.isFinite(lte.getTime()) || gte > lte) {
    throw new TypeError('Invalid date range')
  }
  return { gte, lte }
}

// A frozen synthetic fixture is a rolling example, not real collection
// history. Keep its database fingerprint stable and translate only reserved
// portfolio readings in reports. Ordinary data and sandbox writes stay dated
// as recorded. The anchor exists in every enriched Stage 6.5 fixture.
const DAY = 86_400_000
const portfolioIds: Prisma.GarbageWhereInput = { OR: [
  { garbage_ID: { gte: 100100, lte: 112035 } },
  { garbage_ID: { gte: 200400, lte: 201035 } },
  { garbage_ID: { gte: 300100, lte: 302511 } },
  { garbage_ID: { gte: 310000, lte: 310023 } },
  { garbage_ID: { gte: 400400, lte: 401089 } },
  { garbage_ID: { gte: 500100, lte: 512051 } },
  { garbage_ID: { gte: 604130, lte: 610514 } },
] }
type ReportRange = ReturnType<typeof parseReportRange>
export async function reportWindows(prisma: Prisma.TransactionClient, range: ReportRange, rollingDemo: boolean, now = Date.now()) {
  if (!rollingDemo) return [{ where: { garbage_date: range } as Prisma.GarbageWhereInput, offset: 0 }]
  const anchor = await prisma.garbage.findUnique({ where: { garbage_ID: 200400 }, select: { garbage_date: true } })
  if (!anchor) return [{ where: { garbage_date: range } as Prisma.GarbageWhereInput, offset: 0 }]
  const offset = (Math.floor(now / DAY) - Math.floor(anchor.garbage_date.getTime() / DAY)) * DAY
  if (offset <= 0) return [{ where: { garbage_date: range } as Prisma.GarbageWhereInput, offset: 0 }]
  return [
    { where: { garbage_date: range, NOT: portfolioIds } as Prisma.GarbageWhereInput, offset: 0 },
    { where: { ...portfolioIds, garbage_date: { gte: new Date(range.gte.getTime()-offset), lte: new Date(range.lte.getTime()-offset) } } as Prisma.GarbageWhereInput, offset },
  ]
}

function categoryFor(id: number) {
  const category = categoryById.get(id)
  if (!category) throw new Error('Unsupported waste category in report')
  return category
}

function assertComplete(groups: readonly unknown[]) {
  // Never publish a partial report under the guise of a complete total.
  if (groups.length > MAX_REPORT_GROUPS) {
    throw new Error('Report limit exceeded; narrow the date range')
  }
}

type WeightByType = Record<typeof categories[number]['key'], number>
const emptyWeights = (): WeightByType => ({ paper: 0, glass: 0, plastic: 0, bio: 0, mixed: 0 })

export async function companyWasteReport(
  prisma: Prisma.TransactionClient,
  actor: Actor | null | undefined,
  props: { company_ID: number; garbage_dateFrom: string; garbage_dateTo: string } | null | undefined,
  rollingDemo = false,
) {
  if (!actor || !props || ![9, 10].includes(actor.users_typeID) || props.company_ID !== actor.users_ID) {
    throw new TypeError('Unauthorized')
  }
  const range = parseReportRange(props.garbage_dateFrom, props.garbage_dateTo)
  const ownership = await prisma.dumpster_Owners.findMany({
    where: { dumpsterOwners_ownerID: actor.users_ID, dumpsterOwners_statusID: 17 },
    select: { dumpsterOwners_dumpsterID: true },
    orderBy: { dumpsterOwners_dumpsterID: 'asc' },
  })
  const ids = [...new Set(ownership.map(owner => owner.dumpsterOwners_dumpsterID))]
  if (ids.length === 0) return []

  // Let PostgreSQL sum the readings. The previous implementation fetched
  // every reading and scanned the dumpster array twice per reading.
  const windows = await reportWindows(prisma, range, rollingDemo)
  const groups = (await Promise.all(windows.map(window => prisma.garbage.groupBy({
    by: ['garbage_dumpsterID', 'garbage_typeID'],
    where: { garbage_dumpsterID: { in: ids }, ...window.where },
    _sum: { garbage_weight: true },
    orderBy: [{ garbage_dumpsterID: 'asc' }, { garbage_typeID: 'asc' }],
    take: MAX_REPORT_GROUPS + 1,
  })))).flat()
  assertComplete(groups)
  const totals = new Map(ids.map(id => [id, emptyWeights()]))
  for (const group of groups) {
    const weights = totals.get(group.garbage_dumpsterID)
    if (!weights) throw new Error('Unexpected shelter in report')
    weights[categoryFor(group.garbage_typeID).key] += group._sum.garbage_weight ?? 0
  }
  return [...totals].map(([dumpsterID, garbage]) => ({ dumpsterID, garbage }))
}

type DailyWeight = {
  monthIndex: number
  month: string
  garbage_sum: number
  waste_name: string
  garbage_typeID: number
  garbage_fullDate: string
}

export async function residentWasteReport(
  prisma: Prisma.TransactionClient,
  actor: Actor | null | undefined,
  props: { garbage_startDate?: string | null; garbage_endDate?: string | null },
  rollingDemo = false,
) {
  if (!actor) throw new TypeError('Unauthorized')
  const range = parseReportRange(props.garbage_startDate, props.garbage_endDate)
  const windows = await reportWindows(prisma, range, rollingDemo)
  const groups = (await Promise.all(windows.map(async window => {
    const rows = await prisma.garbage.groupBy({
      by: ['garbage_date', 'garbage_typeID'],
      where: { garbage_usersID: actor.users_ID, ...window.where },
      _sum: { garbage_weight: true },
      orderBy: [{ garbage_date: 'asc' }, { garbage_typeID: 'asc' }],
      take: MAX_REPORT_GROUPS + 1,
    })
    assertComplete(rows)
    return window.offset ? rows.map(group => ({
      ...group, garbage_date: new Date(group.garbage_date.getTime() + window.offset),
    })) : rows
  }))).flat()
  assertComplete(groups)
  if (windows.length > 1) groups.sort((a,b) => a.garbage_date.getTime()-b.garbage_date.getTime() || a.garbage_typeID-b.garbage_typeID)
  const ids = [...new Set(groups.map(group => group.garbage_typeID))]
  const types = ids.length ? await prisma.type.findMany({
    where: { type_ID: { in: ids } },
    select: { type_ID: true, type_name: true },
  }) : []
  const names = new Map(types.map(type => [type.type_ID, type.type_name]))
  const daily = new Map<string, DailyWeight>()
  const totals = emptyWeights()

  for (const group of groups) {
    const day = group.garbage_date.toISOString().slice(0, 10)
    const category = categoryFor(group.garbage_typeID)
    const key = day + ':' + group.garbage_typeID
    const weight = group._sum.garbage_weight ?? 0
    totals[category.key] += weight
    const existing = daily.get(key)
    if (existing) existing.garbage_sum += weight
    else daily.set(key, {
      monthIndex: group.garbage_date.getUTCMonth() + 1,
      month: polishMonths[group.garbage_date.getUTCMonth()],
      garbage_sum: weight,
      waste_name: names.get(group.garbage_typeID) ?? '',
      garbage_typeID: group.garbage_typeID,
      garbage_fullDate: new Date(day).toISOString(),
    })
  }
  const garbageTypes = categories.map(({ key, ...category }) => ({ ...category, mass: totals[key] }))
  return {
    pieChart: { garbageTypes, total: garbageTypes.reduce((sum, item) => sum + item.mass, 0) },
    lineChart: [...daily.values()],
  }
}
