import { type Prisma, type Session, type Users } from '@prisma/client'
import { sign, verify } from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'
import { env } from '../../../env'

const signRefreshToken = (session: Session) => {
  const { id, userId } = session

  const refreshToken = sign({ id, userId, tokenType: 'refresh' }, env.REFRESH_TOKEN_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
  })

  return refreshToken
}

export const decodeRefreshToken = (refreshToken: string) => {
  try {
    const decoded = verify(refreshToken, env.REFRESH_TOKEN_SECRET, { algorithms: ['HS256'] })

    if (typeof decoded === 'string') {
      throw new TypeError('Wrong refresh token payload')
    }

    const { id, userId, tokenType } = decoded

    if (tokenType !== 'refresh' || typeof id !== 'string' || typeof userId !== 'number' || !Number.isSafeInteger(userId)) {
      throw new TypeError('Wrong refresh token payload')
    }

    return { id, userId }
  } catch {
    return null
  }
}

export const createRefreshToken = async (user: Users, database: Prisma.TransactionClient) => {
  if (user.users_statusID !== 1) return null
  try {
    const session = await database.session.create({
      data: {
        id: randomUUID(),
        userId: user.users_ID,
      },
    })

    return signRefreshToken(session)
  } catch {
    return null
  }
}

export const removeRefreshToken = async (refreshToken: string, database: Prisma.TransactionClient) => {
  const payload = decodeRefreshToken(refreshToken)

  if (payload === null) {
    return
  }

  try {
    await database.session.delete({
      where: {
        id: payload.id,
        userId: payload.userId,
      },
    })
  } catch {}
}

export const renewRefreshToken = async (refreshToken: string, database: Prisma.TransactionClient) => {
  const payload = decodeRefreshToken(refreshToken)

  if (payload === null) {
    return null
  }

  try {
    const session = await database.session.update({
      where: {
        id: payload.id,
        userId: payload.userId,
        user: { users_statusID: 1 },
      },
      data: {
        id: randomUUID(),
      },
      include: {
        user: true,
      },
    })

    if (!session.user || session.user.users_statusID !== 1) {
      return null
    }

    return { refreshToken: signRefreshToken(session), user: session.user }
  } catch {
    return null
  }
}
