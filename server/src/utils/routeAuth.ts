import type { FieldAuthorizeResolver } from 'nexus/dist/plugins/fieldAuthorizePlugin'
import type { Prisma, Users } from '@prisma/client'

type AuthResolver = FieldAuthorizeResolver<any, any>

export const loggedIn = (): AuthResolver =>
  (_parent, _args, { user }) => Boolean(user)

export const hasRole = (roles: readonly number[]): AuthResolver =>
  (_parent, _args, { user }) => Boolean(user && roles.includes(user.users_typeID))

// Never use verification status placeholders as identity-verification proof.
// This legacy helper is not used by the schema.
export const verified = (_isVerified: boolean): AuthResolver => () => false

export async function activeCommunities(prisma: Prisma.TransactionClient, userId: number) {
  const addresses = await prisma.users_Address.findMany({
    where: { usersAddress_userID: userId, usersAddress_statusID: 24 },
    select: { usersAddress_communityID: true },
  })
  return [...new Set(addresses.map(address => address.usersAddress_communityID))]
}

export async function canManageOfficial(prisma: Prisma.TransactionClient, actor: Users, targetId: number) {
  if (actor.users_typeID !== 6) return false
  const communities = await activeCommunities(prisma, actor.users_ID)
  if (communities.length === 0) return false
  const target = await prisma.users.findFirst({
    where: {
      users_ID: targetId,
      users_typeID: 5,
      UsersAddress: {
        some: { usersAddress_communityID: { in: communities } },
      },
    },
    select: { users_ID: true },
  })
  return Boolean(target)
}
