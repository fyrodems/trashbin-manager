import type { Prisma, PrismaClient, Users } from '@prisma/client'
import { activeCommunities } from '../../utils/routeAuth'

export type Actor = Pick<Users, 'users_ID' | 'users_typeID'>
export const publicUser = {
  users_ID: true, users_login: true, users_name: true,
  users_identificationNumber: true, users_phoneNumber: true,
  users_statusID: true, users_typeID: true,
} satisfies Prisma.UsersSelect

export async function officialScope(prisma: PrismaClient, actor: Actor | null | undefined) {
  if (!actor || ![5, 6].includes(actor.users_typeID)) throw new TypeError('Unauthorized')
  return activeCommunities(prisma, actor.users_ID)
}

export function addressScope(communities: number[], statuses = [24]): Prisma.Users_AddressWhereInput {
  return { usersAddress_communityID: { in: communities }, usersAddress_statusID: { in: statuses } }
}

export function userSearch(search?: string | null): Prisma.UsersWhereInput {
  if (!search) return {}
  return { OR: [
    { users_login: { contains: search } },
    { users_name: { contains: search } },
    { users_identificationNumber: { contains: search } },
  ] }
}

export const RELATION_LIMIT = 100
export function complete<T>(rows: T[], max = RELATION_LIMIT): T[] {
  if (rows.length > max) throw new Error('Relation limit exceeded; narrow the search')
  return rows
}

export function linkedIds(value: string) {
  if (value.length > 2000) throw new Error('Relation limit exceeded')
  const ids = [...new Set(value.split(';').filter(token => /^[1-9][0-9]*$/.test(token)).map(Number)
    .filter(id => Number.isSafeInteger(id) && id <= 2147483647))]
  return complete(ids)
}

export function groupBy<T>(rows: T[], key: (row: T) => number) {
  const groups = new Map<number, T[]>()
  for (const row of rows) {
    const id = key(row)
    const group = groups.get(id) ?? []
    group.push(row)
    groups.set(id, group)
  }
  for (const group of groups.values()) complete(group)
  return groups
}
