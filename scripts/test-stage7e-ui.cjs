/* PR E acceptance: real synthetic role reads, desktop and mobile, controlled failures only on loopback. */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const hosted = !['127.0.0.1', 'localhost'].includes(new URL(base).hostname)
const photos = process.env.SCREENSHOT_DIR
const roles = [
  { id: 4, name: 'resident', title: 'Pulpit mieszkańca', data: 'Umowy', paths: ['/statistics', '/cards', '/profile', '/applications'] },
  { id: 5, name: 'official', title: 'Pulpit urzędnika', data: 'Zmiany oczekujące na potwierdzenie', paths: ['/users', '/dumpster', '/archived-applications'] },
  { id: 6, name: 'superofficial', title: 'Pulpit superurzędnika', data: 'Zmiany oczekujące na potwierdzenie', paths: ['/officials', '/users', '/dumpster', '/archived-applications'] },
  { id: 9, name: 'company', title: 'Pulpit firmy', data: 'Statystyki odpadów', paths: ['/company-profile', '/company-dumpsters', '/cards', '/card-orders'] },
  { id: 10, name: 'association', title: 'Pulpit spółdzielni', data: 'Statystyki odpadów', paths: ['/company-profile', '/company-occupants', '/company-dumpsters', '/cards', '/card-orders'] },
  { id: 7, name: 'admin', title: 'Panel administratora', data: 'Wnioski o pakiety kart', paths: [] },
]
const wait = (page, text) => page.getByText(text, { exact: typeof text === 'string' }).first().waitFor({ state: 'visible' })
const operation = route => route.request().postDataJSON()?.operationName
async function open(page, route) {
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.locator('main h1').waitFor()
  await page.waitForLoadState('networkidle')
  assert.equal(new URL(page.url()).pathname, route)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow on ${route}`)
}
async function snapshot(page, name) {
  if (!photos) return
  fs.mkdirSync(photos, { recursive: true })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({path: path.join(photos, name + '.jpg'), type: 'jpeg', quality: 72, animations: 'disabled'})
}
async function failureRecovery(page, route, op, goodText) {
  const handler = r => operation(r) === op ? r.fulfill({ json: { data: null, errors: [{ message: 'Controlled test error' }] } }) : r.continue()
  await page.route('**/graphql', handler)
  await open(page, route)
  await wait(page, 'Nie udało się pobrać danych.')
  assert.equal(await page.getByText(goodText, { exact: true }).count(), 0)
  await page.unroute('**/graphql', handler)
  await page.getByRole('button', { name: 'Ponów' }).first().click()
  await wait(page, goodText)
}
async function enterPeriod(page) {
  for (const [label, value] of [['Od', '2020-01-01'], ['Do', '2020-01-02']]) {
    const input = page.getByLabel(label, { exact: true }); await input.fill(value);
  }
}
async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  try {
    if (!hosted) {
      const guest = await browser.newContext(); try {
        const page = await guest.newPage(); await page.route('**/api/demo', r => r.fulfill({ json: { enabled: false } }));
        await page.goto(base + '/login'); await page.getByRole('button', {name:'Zaloguj', exact:true}).waitFor();
        assert.equal(await page.getByRole('button',{name:'Mieszkaniec',exact:true}).count(), 0);
      } finally { await guest.close() }
    }
    if (photos) {
      const guest = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
      try { const page = await guest.newPage(); await open(page, '/'); await snapshot(page, 'landing'); await open(page, '/login'); await wait(page, 'Wypróbuj Trashbin Manager'); await snapshot(page, 'role-chooser') } finally { await guest.close() }
    }
    for (const role of roles) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
      try {
        const login = await context.request.post(base + '/api/demo/login', { data: { role: role.id } })
        assert.ok(login.ok(), `Role login ${role.id}: ${login.status()}`)
        const page = await context.newPage(); page.setDefaultTimeout(hosted ? 45000 : 15000)
        const errors = [], writes = [], serverErrors = []
        page.on('pageerror', e => errors.push(e.message))
        page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 500) serverErrors.push(r.url()) })
        page.on('request', r => { if (r.url().endsWith('/graphql') && /^\s*mutation\b/.test(r.postDataJSON()?.query ?? '')) writes.push(r.url()) })
        await open(page, '/home'); await wait(page, role.title); await wait(page, role.data); await snapshot(page, role.name)
        if (role.id === 4) {
          await page.getByText('Pokaż dane wykresu', { exact: true }).first().click()
          assert.ok(await page.locator('details[open] table').first().isVisible())
          await open(page, '/statistics'); await page.getByLabel('Roczna masa odpadów według rodzaju').waitFor()
          await page.getByRole('tab', {name:'Statystyki z wybranego zakresu'}).click(); await enterPeriod(page); const residentReport = page.waitForRequest(r => r.url().endsWith('/graphql') && r.postDataJSON()?.operationName === 'UserGarbageGet'); await page.getByRole('button',{name:'Szukaj',exact:true}).click(); const residentVars = (await residentReport).postDataJSON().variables.props; assert.equal(residentVars.garbage_startDate,'2020-01-01'); assert.equal(residentVars.garbage_endDate,'2020-01-02')
          await open(page, '/applications'); await page.getByLabel('Filtruj według statusu').first().selectOption('9')
          if (!hosted) await failureRecovery(page, '/applications', 'UserApplicationsGet', 'Dane personalne')
        } else if ([5,6].includes(role.id)) {
          await page.getByLabel('Kategoria wniosków').selectOption('5')
          await page.getByLabel('Szukaj wniosków').fill('NIEISTNIEJACY')
          await page.waitForTimeout(450); await page.waitForLoadState('networkidle')
          await open(page, '/users'); const resident = page.getByRole('link', {name:/Mieszkaniec Demo/}); await resident.first().click(); await wait(page, 'Dane użytkownika')
          await page.goBack({waitUntil:'networkidle'}); await page.getByRole('link',{name:/Mieszkaniec Demo/}).first().waitFor()
          await page.goForward({waitUntil:'networkidle'}); await wait(page,'Dane użytkownika')
        } else if ([9,10].includes(role.id)) {
          await page.getByLabel('Masa odpadów według rodzaju').waitFor(); await page.getByRole('button',{name:'Wybierz zakres'}).click()
          await enterPeriod(page); const companyReport = page.waitForRequest(r => r.url().endsWith('/graphql') && r.postDataJSON()?.operationName === 'CompanyGarbageGet'); await page.getByRole('button',{name:'Dodaj',exact:true}).click(); const companyVars = (await companyReport).postDataJSON().variables.props; assert.equal(companyVars.garbage_dateFrom,'2020-01-01'); assert.equal(companyVars.garbage_dateTo,'2020-01-02'); await wait(page,'01.01.2020 – 02.01.2020'); await page.getByRole('button',{name:'Pokaż wszystkie'}).click(); await wait(page,'Cała dostępna historia')
          await open(page, '/company-profile'); await page.getByText('Oddziały',{exact:true}).click(); await page.getByText('Główny',{exact:true}).click()
          await open(page, '/company-dumpsters'); await wait(page, 'Zapełnienie kubłów'); await wait(page, /Aktywne umowy|Nie znaleziono kontraktów przypisanych do altany/)
          const contract = page.getByText(/^Umowa nr /).first(); if (role.id === 10) await contract.waitFor(); if (await contract.count()) await contract.click()
          if (!hosted && role.id === 9) {
            await failureRecovery(page, '/card-orders', 'CompanyCardsGet', 'Zamówienia')
          }
        } else {
          await wait(page, 'Altany i właściciele'); await wait(page, 'Konta i urzędnicy'); assert.ok(await page.getByRole('button',{name:'Edytuj altanę'}).first().isDisabled())
        }
        await page.setViewportSize({width:390,height:844}); await open(page,'/home'); await wait(page,role.data); if(role.id===4) await snapshot(page,'resident-mobile')
        for (const route of role.paths) await open(page, route)
        assert.deepEqual(errors, [], role.name); assert.deepEqual(writes, [], role.name); assert.deepEqual(serverErrors, [], role.name)
        console.log('PASS Stage 7E role', role.name)
      } finally { await context.close() }
    }
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
