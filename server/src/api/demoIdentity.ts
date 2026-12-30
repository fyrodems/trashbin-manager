import type { Prisma } from '@prisma/client'

const demoRoles = new Set([4, 5, 6, 7, 9, 10])
export const isDemoRole = (role: unknown): role is number =>
  typeof role === 'number' && demoRoles.has(role)

const loginForRole = (role: number) => `role-${role}@demo.invalid`
type Identity = {
  users_ID: number; users_login: string; users_typeID: number
  users_statusID: number; users_identificationNumber: string
}

export const isPublicDemoIdentity = (user: Identity) =>
  isDemoRole(user.users_typeID) && user.users_ID === user.users_typeID &&
  user.users_login === loginForRole(user.users_typeID) &&
  user.users_identificationNumber === `DEMO-${user.users_ID}` &&
  user.users_statusID === 1

export const isFixtureIdentity = (user: Identity) => {
  const { users_ID: id, users_typeID: role } = user
  const allowed = (role === 4 && id >= 10001 && id <= 10125) ||
    (role === 9 && id >= 11001 && id <= 11012) ||
    (role === 10 && id >= 12001 && id <= 12008) ||
    (role === 5 && id >= 12501 && id <= 12505)
  return allowed && user.users_login === `fixture-${role}-${id}@demo.invalid` &&
    user.users_identificationNumber === `DEMO-FIXTURE-${id}` &&
    [1, 2, 3].includes(user.users_statusID)
}

export async function assertDemoIdentities(database: Prisma.TransactionClient, allowSandboxActors = false) {
  const identities = await database.users.findMany({
    select: { users_ID: true, users_login: true, users_typeID: true,
      users_statusID: true, users_identificationNumber: true },
  })
  if (identities.filter(isPublicDemoIdentity).length !== demoRoles.size ||
      identities.some(user => !isPublicDemoIdentity(user) && !isFixtureIdentity(user) && !(allowSandboxActors &&
        user.users_ID>=100000000 && user.users_ID<2000000000 && [4,5,6].includes(user.users_typeID) &&
        user.users_login===`sandbox-${user.users_typeID}-${user.users_ID}@demo.invalid` &&
        user.users_identificationNumber===`DEMO-SANDBOX-${user.users_ID}` && [1,2].includes(user.users_statusID)))) {
    throw new Error('Demo requires six canonical public identities and only reserved synthetic fixture users')
  }
}

export async function getDemoIdentity(role: number, database: Prisma.TransactionClient) {
  if (!isDemoRole(role)) return null
  const user = await database.users.findUnique({ where: { users_login: loginForRole(role) } })
  return user && isPublicDemoIdentity(user) ? user : null
}
