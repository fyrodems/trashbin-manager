import type { Request, Response, NextFunction } from 'express'

// Per-process limits: global budget and per-client budget. The bounded map
// fails closed under excessive IP cardinality; it never evicts active limits.
const WINDOW_MS = 60_000
type Bucket = { count: number; until: number }

export function demoTrafficLimit(now = Date.now, clientLimit = 600, globalLimit = 1800, maxConcurrent = 16, maxClients = 4096) {
  const clients = new Map<string, Bucket>()
  let global: Bucket = { count: 0, until: 0 }
  let active = 0

  return (req: Request, res: Response, next: NextFunction) => {
    const time = now()
    const key = req.ip || req.socket.remoteAddress || 'unknown'
    if (global.until <= time) {
      global = { count: 0, until: time + WINDOW_MS }
      for (const [ip, bucket] of clients) if (bucket.until <= time) clients.delete(ip)
    }
    const reject = (seconds: number) => {
      res.set('Retry-After', String(Math.max(1, seconds)))
      res.status(429).json({ errors: [{ message: 'Demo request limit exceeded' }] })
    }
    if (global.count >= globalLimit) return reject(Math.ceil((global.until - time) / 1000))
    let bucket = clients.get(key)
    if (!bucket || bucket.until <= time) {
      if (!bucket && clients.size >= maxClients) return reject(60)
      bucket = { count: 0, until: time + WINDOW_MS }
      clients.set(key, bucket)
    }
    if (bucket.count >= clientLimit) return reject(Math.ceil((bucket.until - time) / 1000))
    if (active >= maxConcurrent) return reject(1)
    global.count++
    bucket.count++
    active++
    let released = false
    const release = () => {
      if (!released) { released = true; active-- }
    }
    res.once('finish', release)
    res.once('close', release)
    next()
  }
}

export function demoRequestLog(req: Request, res: Response, next: NextFunction) {
  const start = Date.now()
  // Fixed categories, not URLs, query text, cookies, identities or IPs.
  const path = req.originalUrl.split('?')[0]
  const endpoint = path === '/api/demo/login' ? 'login' :
    path === '/api/auth/logout' ? 'logout' :
    path === '/api/health' ? 'health' :
    path === '/graphql' ? 'graphql' : 'api'
  let recorded = false
  const record = (aborted: boolean) => {
    if (recorded) return
    recorded = true
    const status = aborted ? null : res.statusCode
    const outcome = aborted ? 'aborted' :
      status === 429 ? 'throttled' :
      status! >= 500 ? 'error' : status! >= 400 ? 'rejected' : 'ok'
    console.log(JSON.stringify({
      event: 'demo_request', endpoint, status, outcome,
      durationMs: Math.max(0, Date.now() - start),
    }))
  }
  res.once('finish', () => record(false))
  res.once('close', () => record(!res.writableFinished))
  next()
}
