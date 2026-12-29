// Isolated synthetic demo only. No fixture changes or mutation requests.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { AxeBuilder } = require('@axe-core/playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const roles = [
  [4, ['/home', '/profile', '/statistics', '/cards', '/applications']],
  [5, ['/home', '/users', '/dumpster', '/archived-applications']],
  [6, ['/home', '/officials']],
  [9, ['/home', '/company-profile', '/company-dumpsters', '/card-orders']],
  [10, ['/home', '/company-occupants']],
  [7, ['/home']],
]
async function check(page, path, width) {
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await page.locator('main').waitFor()
  await page.locator('h1').first().waitFor()
  await page.waitForLoadState('networkidle')
  assert.equal(new URL(page.url()).pathname, path)
  assert.equal(await page.locator('main').count(), 1)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Page overflow: ${path} at ${width}px`)
  const { violations } = await new AxeBuilder({ page }).analyze()
  const blockers = violations.filter(v => ['critical', 'serious'].includes(v.impact))
  assert.deepEqual(blockers.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), [], `Accessibility: ${path} at ${width}px`)
  console.log(JSON.stringify({ path, width, moderateOrMinor: violations.map(v => v.id) }))
}
async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  try {
    const guest = await browser.newContext({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' })
    const page = await guest.newPage()
    await check(page, '/', 320)
    await check(page, '/login', 320)
    await guest.close()
    // Reuse a single role session across widths so the public demo login limiter stays active.
    for (const [role, paths] of roles) {
      const context = await browser.newContext({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' })
      try {
        const login = await context.request.post(base + '/api/demo/login', { data: { role } })
        assert.ok(login.ok(), `Role login ${role}: ${login.status()}`)
        const page = await context.newPage()
        const writes = [], errors = []
        page.on('request', request => { if (request.url().endsWith('/graphql') && /^\s*mutation\b/.test(request.postDataJSON()?.query ?? '')) writes.push(request.url()) })
        page.on('pageerror', error => errors.push(error.message))
        for (const width of [320, 479, 768, 1024, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 })
          for (const path of width === 320 ? paths : ['/home']) await check(page, path, width)
          if (width === 320) {
            await page.goto(base + '/home', {waitUntil:'networkidle'})
            // Keyboard: skip link is first focus target, Enter moves focus to main.
            await page.keyboard.press('Tab')
            const skip = page.getByRole('link', { name: 'Przejdź do treści' })
            assert.equal(await skip.evaluate(el => el === document.activeElement), true)
            await page.keyboard.press('Enter')
            assert.equal(await page.locator('main').evaluate(el => el === document.activeElement), true)
            const menu = page.getByRole('button', { name: 'Menu', exact: true })
            await menu.focus(); await page.keyboard.press('Enter')
            await page.getByRole('link', { name: 'Pulpit', exact: true }).waitFor()
            await page.keyboard.press('Escape')
            assert.equal(await menu.getAttribute('aria-expanded'), 'false')
            assert.equal(await menu.evaluate(el => el === document.activeElement), true)
            if ([4,9,10].includes(role)) {
              const summary = page.getByText('Pokaż dane wykresu', { exact: true }).first()
              await summary.focus(); await page.keyboard.press('Enter')
              assert.ok(await summary.locator('..').locator('table').isVisible())
            }
          }
        }
        assert.deepEqual(writes, [])
        assert.deepEqual(errors, [])
      } finally { await context.close() }
    }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
