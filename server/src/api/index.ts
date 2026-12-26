import express from 'express'
import cookieParser from 'cookie-parser'
import { expressMiddleware } from '@apollo/server/express4'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { getOperationAST, parse } from 'graphql'
import { server } from './server'
import { context } from './context'
import auth from '../auth'
import prisma from '../db'
import { createAccessToken } from '../auth/helpers/accessToken'

const demo = process.env.DEMO_MODE === 'true'
const roles = new Set([4, 5, 6, 7, 9, 10])

async function start() {
  if (process.env.NODE_ENV === 'production' && !demo) {
    throw new Error('Public deployment is supported only in isolated DEMO_MODE pending a full authorization audit.')
  }
  if (demo) {
    const users = await prisma.users.findMany({ select: { users_login: true, users_typeID: true } })
    if (users.length !== roles.size || users.some(user => !roles.has(user.users_typeID) || user.users_login !== `role-${user.users_typeID}@demo.invalid`)) {
      throw new Error('Demo requires a dedicated, seeded database with exactly six synthetic users')
    }
  }
  await server.start()
  const app = express()
  app.disable('x-powered-by')
  app.use(cookieParser())
  app.use(express.json({ limit: '100kb' }))
  app.use(['/api', '/graphql'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      res.json({ ok: true, demo })
    } catch { res.status(503).json({ ok: false }) }
  })
  app.get('/api/demo', (_req, res) => res.json({ enabled: demo }))
  app.post('/api/demo/login', async (req, res) => {
    if (!demo) return res.sendStatus(404)
    if (!roles.has(req.body?.role)) return res.sendStatus(400)
    try {
      const role = req.body.role as number
      const user = await prisma.users.findUnique({
        where: { users_login: `role-${role}@demo.invalid` },
      })
      if (!user || user.users_typeID !== role || user.users_statusID !== 1) return res.sendStatus(503)
      res.cookie('access_token', createAccessToken(user), {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 60 * 60 * 1000,
      })
      return res.json({ ok: true })
    } catch { return res.sendStatus(503) }
  })
  app.use('/api/auth', (req, res, next) => {
    if (demo && req.path !== '/logout') return res.sendStatus(403)
    next()
  }, auth)
  app.use('/graphql', (req, res, next) => {
    if (!demo) return next()
    // Only selected query operations are allowed. Reject batched, persisted,
    // ambiguous and malformed requests rather than permitting writes.
    try {
      const operation = getOperationAST(parse(req.body.query), req.body.operationName)
      if (req.method !== 'POST' || !operation || operation.operation !== 'query') {
        return res.status(403).json({ errors: [{ message: 'Tryb demo: tylko odczyt danych.' }] })
      }
      next()
    } catch { res.status(400).json({ errors: [{ message: 'Invalid GraphQL request' }] }) }
  }, expressMiddleware(server, { context }))
  const clientDir = resolve(process.cwd(), '../client/dist')
  if (existsSync(clientDir)) {
    app.use(express.static(clientDir))
    app.get('*', (_req, res) => res.sendFile(resolve(clientDir, 'index.html')))
  }
  app.listen(Number(process.env.PORT || 4000), '0.0.0.0', () => console.log('Trashbin Manager listening'))
}
start().catch(error => { console.error(error); process.exit(1) })
