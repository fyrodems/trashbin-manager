import { extendType, nonNull, nullable } from 'nexus'
import { polishMonths, totalWeight } from './utils'

export const UserGarbageGetQueryExtension = extendType({
  type: 'UserGarbageQuery',
  definition(t) {
    t.field('get', {
      type: 'UserGarbageGetQueryResult',
      args: {
        props: nullable('UserGarbageGetQueryProps'),
      },
      resolve() {
        return true
      },
    })
  },
})

export const UserGarbageGetQueryResultUsage = extendType({
  type: 'UserGarbageGetQueryResult',
  definition(t) {
    t.nonNull.field('result', {
      type: 'UserGarbageSummaryQuery',
      args: {
        props: nonNull('UserGarbageGetQueryProps'),
      },
      async resolve(_parent, { props }, { user, prisma }) {
        if (!user) {
          throw new TypeError('Unauthorized')
        }

        const startDate = new Date(props.garbage_startDate ?? 0)
        const endDate = new Date(props.garbage_endDate ?? Date.now())

        if (!Number.isFinite(startDate.getTime()) || !Number.isFinite(endDate.getTime()) || startDate > endDate) {
          throw new TypeError('Invalid date range')
        }
        const entries = await prisma.garbage.groupBy({
          by: ['garbage_date', 'garbage_typeID'],
          where: { garbage_usersID: user.users_ID, garbage_date: { gte: startDate, lte: endDate } },
          _sum: { garbage_weight: true },
          orderBy: [{ garbage_date: 'asc' }, { garbage_typeID: 'asc' }],
        })
        const types = await prisma.type.findMany({
          where: { type_ID: { in: entries.map(entry => entry.garbage_typeID) } },
        })
        const daily = new Map<string, { monthIndex: number; month: string; garbage_sum: number; waste_name: string; garbage_typeID: number; garbage_fullDate: string }>()
        for (const entry of entries) {
          const date = entry.garbage_date.toISOString().slice(0, 10)
          const key = `${date}:${entry.garbage_typeID}`
          const existing = daily.get(key)
          const weight = entry._sum.garbage_weight ?? 0
          if (existing) existing.garbage_sum += weight
          else daily.set(key, {
            monthIndex: entry.garbage_date.getUTCMonth() + 1,
            month: polishMonths[entry.garbage_date.getUTCMonth()],
            garbage_sum: weight,
            waste_name: types.find(type => type.type_ID === entry.garbage_typeID)?.type_name ?? '',
            garbage_typeID: entry.garbage_typeID,
            garbage_fullDate: new Date(date).toISOString(),
          })
        }
        const wasteData = [...daily.values()]

        const garbageSumTypes = [
          {
            type: 'Metale i tworzywa',
            typeID: 13,
            mass: totalWeight(wasteData, 'metale i tworzywa sztuczne'),
            color: '#FFE352',
          },
          {
            type: 'Papier',
            typeID: 11,
            mass: totalWeight(wasteData, 'papier'),
            color: '#5278FF',
          },
          {
            type: 'Szkło',
            typeID: 14,
            mass: totalWeight(wasteData, 'szkło'),
            color: '#5F8D4E',
          },
          {
            type: 'Bioodpady',
            typeID: 12,
            mass: totalWeight(wasteData, 'bioodpady'),
            color: '#4e2129',
          },
          {
            type: 'Odpady zmieszane',
            typeID: 15,
            mass: totalWeight(wasteData, 'odpady zmieszane'),
            color: '#2f2f2f',
          },
        ]

        const totalWasteMass = garbageSumTypes.reduce(
          (acc, { mass }) => acc + mass,
          0
        )

        return {
          pieChart: {
            garbageTypes: garbageSumTypes,
            total: totalWasteMass,
          },
          lineChart: wasteData,
        }
      },
    })
  },
})
