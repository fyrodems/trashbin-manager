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
    await page.goto(origin + '/cards')
    await button('Dodaj nową kartę').click()
    await select('Wybierz altanę', 'Altana Gminna')
    const request = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/demo/command') && r.request().method() === 'POST'
    )
    await button('Zapisz').click()
    const response = await request
    assert.equal(response.status(), 200)
    await page.waitForLoadState('networkidle')
    await button('Dodaj nową kartę').waitFor()
    const requestIdSql = `SELECT "cardsApplications_ID" FROM "Cards_Applications" WHERE "cardsApplications_userID"=4 AND "cardsApplications_dumpstersIDs"='3' AND "cardsApplications_ID">=100000000`
    const slot = free.find((i) => Boolean(sql(i, requestIdSql)))
    assert.ok(slot, 'Browser action persists in sandbox PostgreSQL')
    const id = Number(sql(slot, requestIdSql))
    assert.ok(Number.isInteger(id) && id >= 100000000)
    await button('Wyloguj').click()
    await button('Urzędnik').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    await page.getByLabel('Kategoria wniosków').selectOption('3')
    await page.getByLabel('Szukaj wniosków').fill('role-4@demo.invalid')
    const canonical = page.getByText(
      'Nowa karta dla użytkownika Demo – Mieszkaniec',
      { exact: true }
    )
    await canonical.first().waitFor()
    // Open both canonical application rows; select the newly requested shelter.
    await page.waitForTimeout(600)
    for (let n = 0; n < (await canonical.count()); n++)
      await canonical.nth(n).click()
    const item = page
      .locator('.ant-collapse-item')
      .filter({ has: page.getByText('Altana Gminna', { exact: true }) })
    await item.getByRole('button', { name: 'Zatwierdź', exact: true }).click()
    const review = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/demo/command') && r.request().method() === 'POST'
    )
    await button('Potwierdź').click()
    assert.equal((await review).status(), 200)
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    assert.notEqual(
      sql(
        slot,
        `SELECT "cardsApplications_statusID" FROM "Cards_Applications" WHERE "cardsApplications_ID"=${id}`
      ),
      '9'
    )
    // Dispose of baseline pending orders through the authorized admin endpoint
    // (fixture preparation; the newly submitted order is reviewed in the native UI).
    await button('Wyloguj').click()
    await button('Administrator').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    const pending = sql(
      slot,
      'SELECT "cardsBulkOrder_ID" FROM "CardsBulk_Order" WHERE "cardsBulkOrder_userID"=9 AND "cardsBulkOrder_statusID"=19'
    )
      .split(/\s+/)
      .filter(Boolean)
      .map(Number)
    for (const id of pending) {
      const result = await page
        .context()
        .request.post(origin + '/api/demo/command', {
          headers: { Origin: origin },
          data: {
            query:
              'mutation SandboxCommand($input: SandboxCommandInput!) { sandboxCommand(input: $input) { id } }',
            operationName: 'SandboxCommand',
            variables: { input: { kind: 'REVIEW_ORDER', id, accept: false } },
          },
        })
      assert.equal(result.status(), 200)
      assert.ok((await result.json()).data?.sandboxCommand?.id)
    }
    assert.equal(
      sql(
        slot,
        'SELECT count(*) FROM "CardsBulk_Order" WHERE "cardsBulkOrder_userID"=9 AND "cardsBulkOrder_statusID"=19'
      ),
      '0'
    )
    await button('Wyloguj').click()
    await button('Firma').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
    await page.goto(origin + '/card-orders')
    await button('Złóż wniosek o nowe karty').click()
    await page.getByRole('spinbutton', { name: 'Liczba kart' }).fill('2')
    const orderResponse = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/demo/command') && r.request().method() === 'POST'
    )
    await button('Zapisz').click()
    assert.equal((await orderResponse).status(), 200)
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    const orderId = Number(
      sql(
        slot,
        'SELECT "cardsBulkOrder_ID" FROM "CardsBulk_Order" WHERE "cardsBulkOrder_userID"=9 AND "cardsBulkOrder_statusID"=19'
      )
    )
    assert.ok(orderId >= 100000000)
    await button('Wyloguj').click()
    await button('Administrator').click()
    const newOrder = page.locator(
      'tr[data-row-key=' + JSON.stringify(String(orderId)) + ']'
    )
    await newOrder
      .getByRole('button', { name: 'Zatwierdź', exact: true })
      .click()
    const orderApproval = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/demo/command') && r.request().method() === 'POST'
    )
    await button('Potwierdź').click()
    assert.equal((await orderApproval).status(), 200)
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    assert.equal(
      sql(
        slot,
        `SELECT "cardsBulkOrder_statusID" FROM "CardsBulk_Order" WHERE "cardsBulkOrder_ID"=${orderId}`
      ),
      '20'
    )
    await button('Wyloguj').click()
    await button('Urzędnik').click()
    await page
      .getByText('Operacje dostępne dla roli', { exact: true })
      .waitFor()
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
    // Real chooser, role switches and visible native destinations for all six roles.
    const rolePages = [
      ['Mieszkaniec','/profile','Mój profil'],
      ['Urzędnik','/dumpster','Altany śmietnikowe'],
      ['Superurzędnik','/officials','Lista urzędników'],
      ['Firma','/company-dumpsters','Altany śmietnikowe'],
      ['Spółdzielnia','/company-occupants','Użytkownicy'],
      ['Administrator','/home','Panel administratora'],
    ]
    for (const [role,route] of rolePages) {
      await page.setViewportSize({width:1280,height:900})
      await button(role).click()
      await page.getByText('Operacje dostępne dla roli',{exact:true}).waitFor()
      await page.goto(origin+route)
      await page.locator('main h1').waitFor()
      assert.equal(new URL(page.url()).pathname,route)
      await page.getByText('Operacje dostępne dla roli',{exact:true}).waitFor()
      await page.waitForLoadState('networkidle')
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),role+' desktop overflow')
      const screenshotDir=process.env.SCREENSHOT_DIR||path.join(require('node:os').tmpdir(),'trashbin-sandbox-shots')
      require('node:fs').mkdirSync(screenshotDir,{recursive:true})
      await page.screenshot({path:path.join(screenshotDir,'sandbox-'+role+'.png'),fullPage:false})
      await page.setViewportSize({width:390,height:844})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),role+' mobile overflow')
      await page.setViewportSize({width:1280,height:900})
      await button('Wyloguj').click()
      await button('Mieszkaniec').waitFor()
      console.log('NATIVE ROLE PASS',role,route)
    }
    await button('Zakończ').click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'OK', exact: true })
      .click()
    await button('Uruchom sandbox').waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS native card page, official queue and company/admin order cross-role flows, committed write, refresh, mobile, reset and release'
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
