import { type Prisma, type Users } from '@prisma/client'
import { sign, verify } from 'jsonwebtoken'
import { env } from '../../../env'
import { isPublicDemoIdentity } from '../../api/demoIdentity'

export const createAccessToken = ({ users_ID }: Users) =>
  sign({ userId: users_ID, tokenType: 'access' }, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN,
    algorithm: 'HS256',
  })

export const getUserByAccessToken = async (token: string, database: Prisma.TransactionClient) => {
  try {
    const payload = verify(token, env.ACCESS_TOKEN_SECRET, { algorithms: ['HS256'] })
    if (typeof payload === 'string' || payload.tokenType !== 'access' || !Number.isSafeInteger(payload.userId)) return null
    const user = await database.users.findUnique({ where: { users_ID: payload.userId } })
    if (user?.users_statusID !== 1) return null
    if (process.env.DEMO_MODE === 'true' && !isPublicDemoIdentity(user)) return null
    return user
  } catch { return null }
}
