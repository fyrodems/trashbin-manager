/* Install Playwright separately, then run with the app and DB already started. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
async function main() {
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  })
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    let errors = []
    page.on('pageerror', e => errors.push(e.message))
    for (const role of ['Mieszkaniec', 'Urzędnik', 'Superurzędnik', 'Firma', 'Spółdzielnia', 'Administrator']) {
      errors = []
      await context.clearCookies()
      await page.goto(base + '/login')
      await page.getByRole('button', { name: role, exact: true }).click()
      await page.waitForURL('**/home')
      await page.getByText('Demo – ' + role, { exact: true }).first().waitFor()
      await page.waitForTimeout(1000)
      assert.deepEqual(errors, [], role)
      console.log('PASS UI role', role)
    }
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
