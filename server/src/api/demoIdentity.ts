import prisma from '../db'

const demoRoles = new Set([4, 5, 6, 7, 9, 10])
export const isDemoRole = (role: unknown): role is number =>
  typeof role === 'number' && demoRoles.has(role)

const loginForRole = (role: number) => `role-${role}@demo.invalid`

export async function assertDemoIdentities() {
  const identities = await prisma.users.findMany({
    select: { users_login: true, users_typeID: true, users_statusID: true },
  })
  if (identities.length !== demoRoles.size ||
      new Set(identities.map(user => user.users_typeID)).size !== demoRoles.size ||
      identities.some(user => !isDemoRole(user.users_typeID) ||
        user.users_login !== loginForRole(user.users_typeID) || user.users_statusID !== 1)) {
    throw new Error('Demo requires a dedicated, seeded database with exactly six active synthetic users')
  }
}

export async function getDemoIdentity(role: number) {
  if (!isDemoRole(role)) return null
  const user = await prisma.users.findUnique({ where: { users_login: loginForRole(role) } })
  return user && user.users_typeID === role && user.users_statusID === 1 ? user : null
}
