/* Optional audit tool. Install playwright + @axe-core/playwright separately.
 * Defaults to isolated local demo; do not run against real data. Only login
 * (session cookie) and reads are used. No response payloads are persisted. */
const { chromium } = require('playwright')
const { AxeBuilder } = require('@axe-core/playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const roles = { resident: [4, '/cards'], official: [5, '/users'], superofficial: [6, '/officials'], company: [9, '/company-dumpsters'], association: [10, '/company-occupants'], admin: [7] }
async function main() {
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
  try {
    for (const [role, [id, route]] of Object.entries(roles)) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      try {
        const login = await context.request.post(base + '/api/demo/login', { data: { role: id } })
        if (!login.ok()) throw new Error('Demo login failed: ' + login.status())
        const page = await context.newPage()
        for (const path of ['/home', route].filter(Boolean)) {
          const operations = []
          const listener = request => { if (request.url().endsWith('/graphql')) operations.push(request.postDataJSON()?.operationName) }
          page.on('request', listener)
          const start = Date.now()
          await page.goto(base + path, { waitUntil: 'networkidle' })
          const elapsedMs = Date.now() - start
          const resources = await page.evaluate(() => performance.getEntriesByType('resource').reduce((result, resource) => {
            const type = resource.name.endsWith('/graphql') ? 'graphql' : resource.name.match(/\.(js|css|svg|png|woff2?)(?:\?|$)/)?.[1] || 'other'
            result[type] = (result[type] || 0) + resource.transferSize
            return result
          }, {}))
          const { violations } = await new AxeBuilder({ page }).analyze()
          console.log(JSON.stringify({ role, path, elapsedMs, operations, resources, accessibility: violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) }))
          page.off('request', listener)
        }
      } finally { await context.close() }
    }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
