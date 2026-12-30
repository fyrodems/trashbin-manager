import type { Prisma, Users } from '@prisma/client'
import { type Response } from 'express'
import { type ExpressContextFunctionArgument } from '@as-integrations/express4'
import { getUserByAccessToken } from '../auth/helpers/accessToken'
import { readCookies } from '../auth/helpers/cookies'
import prisma from '../db'

export type Context = { res: Response; prisma: Prisma.TransactionClient; user?: Users | null }

export const context = async ({ req, res }: ExpressContextFunctionArgument): Promise<Context> => {
  const { accessToken } = readCookies(req)

  if (!accessToken) {
    return { res, prisma }
  }

  const user = await getUserByAccessToken(accessToken, prisma)

  return { user, res, prisma }
}
