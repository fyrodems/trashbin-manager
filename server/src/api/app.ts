import express from 'express'
import cookieParser from 'cookie-parser'
import { expressMiddleware } from '@as-integrations/express4'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { server } from './server'
import { context } from './context'
import auth from '../auth'
import prisma from '../db'
import { demoGraphQLGuard } from './demoGraphQL'
import { demoTrafficLimit, demoRequestLog } from './demoTraffic'
import { demoRoutes, demoAuthRoutes } from './demoRoutes'
import { withReadBudget } from './readBudget'
import { httpErrorHandler } from './httpErrors'
import { sandboxRoutes, sandboxGraphQL } from '../sandbox/routes'
import type { SandboxPool } from '../sandbox/pool'
import type { SandboxConfig } from '../sandbox/config'

/** Called only after startup validation and Apollo's start. */
export function createApp(demo: boolean, sandbox?: { pool: SandboxPool; config: SandboxConfig }) {
  const app = express()
  app.disable('x-powered-by')
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Referrer-Policy', 'same-origin')
    res.set('X-Frame-Options', 'DENY')
    res.set('Content-Security-Policy', "frame-ancestors 'none'")
    next()
  })
  // Include throttled requests and parser errors in the cache policy.
  app.use(['/api', '/graphql'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  if (process.env.RENDER === 'true') app.set('trust proxy', 1)
  if (demo) {
    app.use(['/api', '/graphql'], demoRequestLog)
    app.use('/api/demo/login', demoTrafficLimit(Date.now, 30, 180, 8))
    app.use('/graphql', demoTrafficLimit())
  }
  app.use(cookieParser())
  app.use(express.json({ limit: '100kb' }))
  app.get('/api/health', async (_req, res) => {
    const release = process.env.RENDER_GIT_COMMIT
    if (release && /^[a-f0-9]{40}$/.test(release)) res.set('X-Release-Commit', release)
    try {
      await prisma.users.findFirst({ select: { users_ID: true } })
      res.json({ ok: true, demo })
    } catch { res.status(503).json({ ok: false }) }
  })
  if (sandbox) {
    const routes = sandboxRoutes(sandbox.pool, sandbox.config)
    app.use('/api/demo', routes.router)
    app.use('/api/auth', routes.auth)
  }
  app.use('/api/demo', demoRoutes(demo))
  app.use('/api/auth', demo ? demoAuthRoutes() : auth)
  if (demo) app.use('/graphql', demoGraphQLGuard, (_req, _res, next) => withReadBudget(next))
  if (sandbox) app.use('/graphql', sandboxGraphQL(sandbox.pool))
  app.use('/graphql', expressMiddleware(server, { context }))

  // Never send the SPA shell as a successful response to an unknown API URL.
  app.use('/api', (_req, res) => res.status(404).json({ errors: [{ message: 'API route not found' }] }))
  const clientDir = resolve(process.cwd(), '../client/dist')
  if (existsSync(clientDir)) {
    app.use(express.static(clientDir, {
      setHeaders: (res, path) => {
        if (path.endsWith('.html')) res.setHeader('Cache-Control', 'no-store')
      },
    }))
    app.get('*', (_req, res) => {
      res.set('Cache-Control', 'no-store')
      res.sendFile(resolve(clientDir, 'index.html'))
    })
  }
  app.use(httpErrorHandler)
  return app
}
