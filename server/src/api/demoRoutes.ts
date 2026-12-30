import masterPrisma from '../db'
import { Router } from 'express'
import { createAccessToken } from '../auth/helpers/accessToken'
import { clearCookies } from '../auth/helpers/cookies'
import { getDemoIdentity, isDemoRole } from './demoIdentity'

export function demoRoutes(enabled: boolean) {
  const router = Router()
  router.get('/', (_req, res) => res.json({ enabled }))
  router.get('/status', (_req,res)=>res.json({mode:'read-only',capabilities:[],sandboxAvailable:false}))
  router.post('/login', async (req, res) => {
    if (!enabled) return res.sendStatus(404)
    if (!isDemoRole(req.body?.role)) return res.sendStatus(400)
    try {
      const user = await getDemoIdentity(req.body.role, masterPrisma)
      if (!user) return res.sendStatus(503)
      res.cookie('access_token', createAccessToken(user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 1000,
      })
      return res.json({ ok: true })
    } catch { return res.sendStatus(503) }
  })
  return router
}

export function demoAuthRoutes() {
  const router = Router()
  // Public read-only demo never rotates/deletes database sessions.
  router.post('/logout', (_req, res) => {
    clearCookies(res)
    res.json({ status: 'Success' })
  })
  router.use((_req, res) => res.sendStatus(403))
  return router
}
