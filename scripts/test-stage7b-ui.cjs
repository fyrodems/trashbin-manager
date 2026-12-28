// Run only against an isolated demo; optional BASELINE_URL is an isolated PR A build.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fs = require('node:fs/promises')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const baseline = process.env.BASELINE_URL
const roles = ['Mieszkaniec', 'Urzędnik', 'Superurzędnik', 'Firma', 'Spółdzielnia', 'Administrator']
const dashboards = ['Umowy', 'Zmiany oczekujące na potwierdzenie', 'Zmiany oczekujące na potwierdzenie', 'Statystki', 'Statystki', 'Wnioski o pakiety kart']

async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      for (const [i, role] of roles.entries()) {
        for (const url of [base, ...(baseline ? [baseline] : [])]) {
          const context = await browser.newContext({ viewport })
          try {
            const page = await context.newPage()
            const errors = []
            page.on('pageerror', e => errors.push(e.message))
            await page.goto(url + '/login')
            await page.getByRole('button', { name: role, exact: true }).click()
            await page.waitForURL('**/home')
            await page.getByText(dashboards[i], { exact: true }).first().waitFor()
            const notice = page.getByText('Demo · fikcyjne dane · tylko odczyt', { exact: true })
            await notice.waitFor()
            assert.equal(await notice.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(238, 246, 231)')
            await page.waitForLoadState('networkidle')
            if (url === base) {
              assert.equal(await notice.evaluate(el => getComputedStyle(el).paddingTop), '8px')
              if (role === 'Firma' || role === 'Spółdzielnia') {
                assert.equal(await page.locator('.ant-statistic').count(), 4)
                await page.getByText('Całkowita suma wyrzuconych śmieci', { exact: true }).waitFor()
              }
              if (role === 'Administrator') {
                const badge = page.locator('[data-status-tone]').first()
                await badge.waitFor()
                assert.ok((await badge.textContent()).trim())
              }
              assert.deepEqual(errors, [], role)
            }
            if (process.env.SCREENSHOT_DIR) {
              await fs.mkdir(process.env.SCREENSHOT_DIR, { recursive: true })
              await page.screenshot({ path: process.env.SCREENSHOT_DIR + '/' + (url === base ? 'B' : 'A') + '-' + i + '-' + viewport.width + '.png', animations: 'disabled' })
            }
            console.log(JSON.stringify({ role, width: viewport.width, release: url === base ? 'B' : 'A', result: 'pass' }))
          } finally { await context.close() }
        }
      }
    }
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
