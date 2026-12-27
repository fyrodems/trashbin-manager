import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import { expressMiddleware } from '@as-integrations/express4'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { server } from './server'
import { context } from './context'
import auth from '../auth'
import prisma from '../db'
import { createAccessToken } from '../auth/helpers/accessToken'
import { clearCookies } from '../auth/helpers/cookies'
import { demoGraphQLGuard } from './demoGraphQL'
import { demoTrafficLimit, demoRequestLog } from './demoTraffic'
import { assertReadOnlyDatabase } from './demoDatabase'

const demo = process.env.DEMO_MODE === 'true'
const roles = new Set([4, 5, 6, 7, 9, 10])

async function start() {
  if (process.env.NODE_ENV === 'production' && !demo) {
    throw new Error('Public deployment is supported only in isolated DEMO_MODE pending a full authorization audit.')
  }
  if (demo) {
    await assertReadOnlyDatabase()
    const users = await prisma.users.findMany({ select: { users_login: true, users_typeID: true } })
    if (users.length !== roles.size || users.some(user => !roles.has(user.users_typeID) || user.users_login !== `role-${user.users_typeID}@demo.invalid`)) {
      throw new Error('Demo requires a dedicated, seeded database with exactly six synthetic users')
    }
  }
  await server.start()
  const app = express()
  app.disable('x-powered-by')
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Referrer-Policy', 'same-origin')
    res.set('X-Frame-Options', 'DENY')
    res.set('Content-Security-Policy', "frame-ancestors 'none'")
    next()
  })
  // Render has one trusted reverse proxy; never trust arbitrary forwarded chains.
  if (process.env.RENDER === 'true') app.set('trust proxy', 1)
  if (demo) {
    app.use(['/api', '/graphql'], demoRequestLog)
    app.use('/api/demo/login', demoTrafficLimit(Date.now, 30, 180, 8))
    app.use('/graphql', demoTrafficLimit())
  }
  app.use(cookieParser())
  app.use(express.json({ limit: '100kb' }))
  app.use(['/api', '/graphql'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.users.findFirst({ select: { users_ID: true } })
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
  if (demo) {
    // A public read-only demo must never rotate/delete database sessions.
    app.post('/api/auth/logout', (_req, res) => {
      clearCookies(res)
      res.json({ status: 'Success' })
    })
    app.use('/api/auth', (_req, res) => res.sendStatus(403))
    app.use('/graphql', demoGraphQLGuard)
  } else {
    app.use('/api/auth', auth)
  }
  app.use('/graphql', expressMiddleware(server, { context }))
  const clientDir = resolve(process.cwd(), '../client/dist')
  if (existsSync(clientDir)) {
    app.use(express.static(clientDir))
    app.get('*', (_req, res) => res.sendFile(resolve(clientDir, 'index.html')))
  }
  app.listen(Number(process.env.PORT || 4000), demo ? '0.0.0.0' : '127.0.0.1', () => console.log('Trashbin Manager listening'))
}
start().catch(() => { console.error('Trashbin Manager startup failed; check demo database permissions, fixtures and configuration.'); process.exit(1) })
