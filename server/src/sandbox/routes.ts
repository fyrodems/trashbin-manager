import { Router, type Request, type Response, type NextFunction } from 'express'
import { HeaderMap } from '@apollo/server'
import { sign, verify } from 'jsonwebtoken'
import { env } from '../../env'
import { clearCookies } from '../auth/helpers/cookies'
import { getDemoIdentity, isDemoRole } from '../api/demoIdentity'
import { server } from '../api/server'
import { withReadBudget } from '../api/readBudget'
import { demoTrafficLimit } from '../api/demoTraffic'
import { hashSession, SandboxPool, type LeaseRow, type RoleBinding } from './pool'
import type { SandboxConfig } from './config'

const sessionCookie = 'sandbox_session'
const roleCookie = 'sandbox_role'
const cookie = { httpOnly: true, sameSite: 'strict' as const, path: '/', secure: false }
const lifetime = 2 * 60 * 60 * 1000
const hashFrom = (req: Request) => hashSession(req.cookies?.[sessionCookie])
const hasSession = (req: Request) => req.cookies?.[sessionCookie] !== undefined
const status = (row: LeaseRow | null) => row ? {
  mode: 'sandbox', role: row.role_id, expiresAt: row.expires_at,
  idleExpiresAt: row.idle_expires_at, capabilities: [],
} : { mode: 'read-only', capabilities: [] }
function bindingFrom(req: Request, hash: string): RoleBinding | null {
  try {
    const payload = verify(req.cookies?.[roleCookie], env.ACCESS_TOKEN_SECRET, { algorithms: ['HS256'] })
    if (typeof payload === 'string' || payload.tokenType !== 'sandbox-role' || payload.session !== hash ||
        !Number.isSafeInteger(payload.generation) || !Number.isSafeInteger(payload.version) || !isDemoRole(payload.role)) return null
    return { generation: payload.generation, version: payload.version, role: payload.role }
  } catch { return null }
}
function attachSession(res: Response, secret: string) {
  clearCookies(res)
  res.clearCookie(roleCookie, cookie)
  res.cookie(sessionCookie, secret, { ...cookie, maxAge: lifetime })
}
function clearSession(res: Response) {
  clearCookies(res)
  res.clearCookie(roleCookie, cookie)
  res.clearCookie(sessionCookie, cookie)
}
function failure(res: Response, code = 503) {
  return res.status(code).json({ errors: [{ message: code === 401 ? 'Sandbox session unavailable. Select or restart the workspace.' : 'Sandbox temporarily unavailable.' }] })
}
const wrap = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res, next).catch(() => { if (!res.headersSent) failure(res) }) }

export function sandboxRoutes(pool: SandboxPool, config: SandboxConfig) {
  const router = Router()
  const origin = (req: Request, res: Response, next: NextFunction) => {
    if (req.get('origin') !== config.origin || !req.is('application/json')) {
      res.status(403).json({ errors: [{ message: 'Sandbox requires same-origin JSON requests' }] })
      return
    }
    next()
  }
  const limits = demoTrafficLimit(Date.now, 40, 100, 4)
  const allocation = demoTrafficLimit(Date.now, 8, 24, 2)
  // No automatic lease creation or keepalive on passive discovery.
  router.get('/status', wrap(async (req, res) => {
    const hash = hashFrom(req)
    res.json({ ...status(hash ? await pool.status(hash) : null), sandboxAvailable: pool.available })
  }))
  router.post('/start', allocation, limits, origin, wrap(async (req, res) => {
    const hash = hashFrom(req)
    const existing = hash ? await pool.status(hash) : null
    if (existing) return res.json(status(existing))
    const result = await pool.start()
    if (!result) {
      clearSession(res)
      return res.status(503).json({ ...status(null), reason: 'capacity-or-unavailable' })
    }
    attachSession(res, result.secret)
    return res.status(201).json(status(result.row))
  }))
  // Existing master role selection still works when no workspace cookie is present.
  router.post('/login', (req, _res, next) => hasSession(req) ? next() : next('route'), limits, origin, wrap(async (req, res) => {
    const hash = hashFrom(req)
    if (!hash || !isDemoRole(req.body?.role)) return failure(res, 401)
    const row = await pool.role(hash, req.body.role)
    if (!row) return failure(res, 401)
    clearCookies(res)
    const jwt = sign({
      tokenType: 'sandbox-role', session: hash, generation: row.generation,
      version: row.role_version, role: row.role_id,
    }, env.ACCESS_TOKEN_SECRET, { algorithm: 'HS256', expiresIn: '2h' })
    res.cookie(roleCookie, jwt, { ...cookie, maxAge: lifetime })
    return res.json({ ok: true, ...status(row) })
  }))
  for (const action of ['reset', 'release'] as const) {
    router.post('/' + action, limits, origin, wrap(async (req, res) => {
      const hash = hashFrom(req)
      if (!hash) return failure(res, 401)
      const result = await pool.reset(hash, action === 'release')
      if (!result) return failure(res, 401)
      if (!result.ok) {
        clearSession(res)
        return failure(res)
      }
      if (result.secret) attachSession(res, result.secret)
      else clearSession(res)
      return res.json(status(result.row))
    }))
  }
  // POC-only operation, not a restored domain workflow. Never present in production.
  router.post('/probe', limits, origin, wrap(async (req, res) => {
    const hash = hashFrom(req)
    const binding = hash ? bindingFrom(req, hash) : null
    if (!hash || !binding) return failure(res, 401)
    if (typeof req.body?.name !== 'string' || !/^POC-[A-Z0-9]{1,16}$/.test(req.body.name)) {
      return res.status(400).json({ errors: [{ message: 'Invalid synthetic probe value' }] })
    }
    const result = await pool.probe(hash, binding, req.body.name)
    if (!result) return failure(res, 401)
    return res.json(result)
  }))
  const auth = Router()
  auth.post('/logout', (req, _res, next) => hasSession(req) ? next() : next('route'), limits, origin, wrap(async (req, res) => {
    const hash = hashFrom(req)
    if (!hash || !await pool.role(hash, null)) return failure(res, 401)
    // Keep workspace; invalidate old role token and let visitor select another role.
    clearCookies(res)
    res.clearCookie(roleCookie, cookie)
    return res.json({ status: 'Success' })
  }))
  return { router, auth }
}

export function sandboxGraphQL(pool: SandboxPool) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!hasSession(req)) return next()
    // Guarded by the unchanged query-only AST middleware before this handler.
    void (async () => {
      const hash = hashFrom(req)
      const binding = hash ? bindingFrom(req, hash) : null
      if (!hash || !binding) return failure(res, 401)
      const headers = new HeaderMap()
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') headers.set(key, value)
        else if (Array.isArray(value)) headers.set(key, value.join(', '))
      }
      // Await execution, not the socket lifetime. The slot transaction's row lock
      // fences reset/reassignment even on disconnect or a timed-out statement.
      const result = await withReadBudget(() => pool.execute(hash, binding, async tx => {
        const user = await getDemoIdentity(binding.role, tx)
        if (!user) return null
        const response = await server.executeHTTPGraphQLRequest({
          httpGraphQLRequest: { method: req.method, headers, search: '', body: req.body },
          context: async () => ({ res, prisma: tx, user }),
        })
        if (response.body.kind !== 'complete') throw new Error('Incremental sandbox responses not supported')
        return { headers: response.headers, status: response.status ?? 200, body: response.body.string }
      }))
      if (!result) return failure(res, 401)
      for (const [name, value] of result.headers) res.set(name, value)
      return res.status(result.status).send(result.body)
    })().catch(() => { if (!res.headersSent) failure(res) })
  }
}
