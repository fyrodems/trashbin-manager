/* Browser acceptance for a real cross-role workflow; disposable sandbox only. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')
const {
  databaseUrl,
  sandboxEnv,
  psql,
  db,
} = require('./provision-sandbox-poc.cjs')
const origin = 'http://127.0.0.1:4019'
const sql = (i, q) => psql(databaseUrl(db(i)), '-Atc', q).trim()
const fingerprint = (i) =>
  sql(i, "SELECT sandbox_control.fingerprint('public')")
async function main() {
  const free = [1, 2].filter(
    (i) => sql(i, 'SELECT state FROM sandbox_control.lease') === 'free'
  )
  assert.ok(free.length, 'At least one clean disposable slot required')
  const initial = free.map(fingerprint)
  const child = spawn(process.execPath, ['start.cjs'], {
    cwd: path.resolve(__dirname, '../server'),
    env: {
      ...process.env,
      ...sandboxEnv(),
      DATABASE_URL: databaseUrl(
        'trashbin_demo',
        'trashbin_demo_reader',
        'ci-reader-only'
      ),
      NODE_ENV: 'development',
      DEMO_MODE: 'true',
      PORT: '4019',
      ACCESS_TOKEN_SECRET: 'local-browser-test-secret',
      REFRESH_TOKEN_SECRET: 'local-browser-test-refresh',
      ACCESS_TOKEN_EXPIRES_IN: '1h',
      REFRESH_TOKEN_EXPIRES_IN: '1d',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = '',
    browser
  child.stdout.on('data', (x) => (logs += x))
  child.stderr.on('data', (x) => (logs += x))
  try {
    for (let i = 0; i < 80; i++) {
      if (child.exitCode !== null) throw Error('Server exited')
      try {
        if ((await fetch(origin + '/api/health')).ok) break
      } catch {}
      if (i === 79) throw Error('Server startup timeout')
      await new Promise((r) => setTimeout(r, 250))
    }
    browser = await chromium.launch(
      process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : {}
    )
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    })
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const button = (name) => page.getByRole('button', { name, exact: true })
    const operation = async (name) => {
      await page
        .getByRole('combobox', { name: 'Wybierz operację', exact: true })
        .click()
      await page.getByRole('option', { name, exact: true }).click()
    }
    const select = async (label, option) => {
      await page.getByRole('combobox', { name: label, exact: true }).click()
      await page.getByRole('option', { name: option }).click()
    }
    await page.goto(origin + '/login')
    await button('Uruchom sandbox').click()
    await button('Resetuj dane').waitFor()
    await button('Mieszkaniec').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    await operation('Złóż wniosek o kartę')
    await select('Powiązany rekord', /\(#3\)$/)
    await button('Zapisz w sandboxie').click()
    const success = page.getByText(/Zapisano rekord #\d+/)
    await success.waitFor()
    const id = Number((await success.textContent()).match(/#(\d+)/)[1])
    await button('Odśwież').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    const slot = free.find(
      (i) =>
        sql(
          i,
          `SELECT count(*) FROM "Cards_Applications" WHERE "cardsApplications_ID"=${id}`
        ) === '1'
    )
    assert.ok(slot, 'Browser action persists in sandbox PostgreSQL')
    await button('Wyloguj').click()
    await button('Urzędnik').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    await operation('Rozpatrz wniosek o kartę')
    await select('Rekord', new RegExp(`#${id}\\)`))
    await select('Decyzja', 'Akceptuj')
    await button('Zapisz w sandboxie').click()
    await success.waitFor()
    assert.notEqual(
      sql(
        slot,
        `SELECT "cardsApplications_statusID" FROM "Cards_Applications" WHERE "cardsApplications_ID"=${id}`
      ),
      '9'
    )
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      'Mobile horizontal overflow'
    )
    await button('Resetuj dane').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'OK', exact: true })
      .click()
    await button('Mieszkaniec').waitFor()
    for (let n = 0; n < free.length; n++)
      assert.equal(fingerprint(free[n]), initial[n])
    await button('Zakończ').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'OK', exact: true })
      .click()
    await button('Uruchom sandbox').waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS browser cross-role card application, committed write, refresh, mobile, reset and release'
    )
  } catch (e) {
    console.error(logs)
    throw e
  } finally {
    if (browser) await browser.close()
    if (child.exitCode === null) {
      const done = once(child, 'exit')
      child.kill()
      await done
    }
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
