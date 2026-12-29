// Run on a disposable, identically seeded demo. Outputs timings and transfer counts only.
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const roles = { resident: 4, official: 5, superofficial: 6, company: 9, association: 10, admin: 7 }
async function sample(page, path, round) {
  const operations = []
  const listener = req => { if (req.url().endsWith('/graphql')) operations.push(req.postDataJSON()?.operationName) }
  page.on('request', listener)
  const start = Date.now()
  await page.goto(base + path, { waitUntil: 'networkidle' })
  const elapsedMs = Date.now() - start
  const measurements = await page.evaluate(() => {
    const transfer = performance.getEntriesByType('resource').reduce((result, resource) => {
      const type = resource.name.endsWith('/graphql') ? 'graphql' : resource.name.match(/\.(js|css|svg|png|webp|woff2?)(?:\?|$)/)?.[1] || 'other'
      result[type] = (result[type] || 0) + resource.transferSize
      return result
    }, {})
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null
    return { transfer, fcp, ...window.__labMetrics }
  })
  page.off('request', listener)
  return { path, round, elapsedMs, operations, ...measurements }
}
async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  try {
    for (const width of [390, 1440]) {
      for (const [role, id] of Object.entries({ guest: null, ...roles })) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
        try {
          await ctx.addInitScript(() => {
            window.__labMetrics = { lcp: null, cls: 0, longTaskBlockingMs: 0 }
            for (const [type, update] of [
              ['largest-contentful-paint', e => { window.__labMetrics.lcp = e.startTime }],
              ['layout-shift', e => { if (!e.hadRecentInput) window.__labMetrics.cls += e.value }],
              ['longtask', e => { window.__labMetrics.longTaskBlockingMs += Math.max(0, e.duration - 50) }],
            ]) if (PerformanceObserver.supportedEntryTypes.includes(type)) new PerformanceObserver(list => list.getEntries().forEach(update)).observe({ type, buffered: true })
          })
          if (id !== null) {
            const login = await ctx.request.post(base + '/api/demo/login', { data: { role: id } })
            if (!login.ok()) throw new Error(`Demo login failed: ${login.status()}`)
          }
          const page = await ctx.newPage()
          for (const path of id === null ? ['/', '/login'] : ['/home']) {
            for (const round of ['first', 'repeat']) console.log(JSON.stringify({ role, width, ...await sample(page, path, round) }))
          }
        } finally { await ctx.close() }
      }
    }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
