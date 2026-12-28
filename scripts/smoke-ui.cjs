/* Install Playwright separately; see docs/DEVELOPMENT.md. Use a disposable demo database. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'

const scenarios = [
  { role: 'Mieszkaniec', dashboard: 'Umowy', link: 'Karty dostępu', route: '/cards', data: /Numer karty dostępu: DEMO-4/, denied: '/officials' },
  { role: 'Urzędnik', dashboard: 'Zmiany oczekujące na potwierdzenie', link: 'Altany śmietnikowe', route: '/dumpster', data: /Altana Gminna/, denied: '/officials' },
  { role: 'Superurzędnik', dashboard: 'Zmiany oczekujące na potwierdzenie', link: 'Lista urzędników', route: '/officials', data: 'Demo – Urzędnik', denied: '/company-occupants' },
  { role: 'Firma', dashboard: 'Statystyki odpadów', link: 'Altany śmietnikowe', route: '/company-dumpsters', data: /Altana Parkowa/, denied: '/company-occupants' },
  { role: 'Spółdzielnia', dashboard: 'Statystyki odpadów', link: 'Użytkownicy w spółdzielni', route: '/company-occupants', data: 'Demo – Mieszkaniec', denied: '/officials' },
  { role: 'Administrator', dashboard: 'Wnioski o pakiety kart', data: 'Demo – Firma', denied: '/company-dumpsters' },
]

const navigation = {
  Mieszkaniec: ['/home', '/profile', '/statistics', '/cards', '/applications'],
  Urzędnik: ['/home', '/users', '/dumpster', '/archived-applications'],
  Superurzędnik: ['/home', '/users', '/officials', '/dumpster', '/archived-applications'],
  Firma: ['/home', '/company-profile', '/company-dumpsters', '/cards', '/card-orders'],
  Spółdzielnia: ['/home', '/company-profile', '/company-occupants', '/company-dumpsters', '/cards', '/card-orders'],
  Administrator: ['/home'],
}

async function main() {
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  })
  try {
    for (const scenario of scenarios) {
      // Independent cookie jar and Apollo cache for every role.
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      page.setDefaultTimeout(30000)
      const errors = []
      const serverErrors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('response', response => {
        if (response.url().startsWith(base) && response.status() >= 500) {
          serverErrors.push(`${response.status()} ${response.url()}`)
        }
      })
      const visibleText = (text) => page.getByText(text, { exact: typeof text === 'string' }).first().waitFor({ state: 'visible' })

      try {
        // Opening a protected SPA route anonymously must end on the login screen.
        await page.goto(base + '/home')
        await page.waitForURL('**/login')
        await visibleText('Wypróbuj Trashbin Manager')
        await page.getByRole('button', { name: scenario.role, exact: true }).click()
        await page.waitForURL('**/home')
        await visibleText(new RegExp('Demo – ' + scenario.role))
        await visibleText(scenario.dashboard)
        const menuPaths = await page.locator('header nav a').evaluateAll(links => links.map(link => new URL(link.href).pathname))
        assert.deepEqual(menuPaths, navigation[scenario.role], scenario.role + ': role menu')
        if (scenario.role === 'Mieszkaniec') {
          await page.getByLabel('Udział poszczególnych rodzajów odpadów').waitFor({ state: 'visible' })
          await page.getByLabel('Masa odpadów w ostatnich 30 dniach').waitFor({ state: 'visible' })
          await page.goto(base + '/statistics')
          await page.getByLabel('Roczna masa odpadów według rodzaju').waitFor({ state: 'visible' })
          await page.goto(base + '/home')
        }
        if (['Firma', 'Spółdzielnia'].includes(scenario.role)) {
          await page.getByLabel('Masa odpadów według rodzaju').waitFor({ state: 'visible' })
        }
        if (['Urzędnik', 'Superurzędnik'].includes(scenario.role)) {
          await page.goto(base + '/users')
          await visibleText('Strona 1')
          await page.getByRole('link', { name: /Mieszkaniec Demo/ }).waitFor({ state: 'visible' })
          assert.equal(await page.getByRole('button', { name: 'Poprzednia' }).isDisabled(), true)
          if (process.env.SMOKE_EXPECT_PORTFOLIO === '1') {
            assert.equal(await page.getByRole('button', { name: 'Następna' }).isDisabled(), false)
            await page.getByRole('button', { name: 'Następna' }).click()
            await visibleText('Strona 2')
            await page.getByRole('button', { name: 'Poprzednia' }).click()
            await visibleText('Strona 1')
          } else assert.equal(await page.getByRole('button', { name: 'Następna' }).isDisabled(), true)
          await page.getByLabel('Wyszukaj mieszkańca').fill('NIEISTNIEJACY')
          await visibleText('Brak użytkowników spełniających kryteria wyszukiwania')
          await page.goto(base + '/home')
        }

        // Click a role-specific navigation item and prove real fixture data is displayed.
        if (scenario.link) {
          await page.getByRole('link', { name: scenario.link, exact: true }).click()
          await page.waitForURL('**' + scenario.route)
        }
        await visibleText(scenario.data)

        // Direct navigation to another role's route should never display that view.
        await page.goto(base + scenario.denied)
        await page.waitForURL('**/home')
        await visibleText(new RegExp('Demo – ' + scenario.role))
        await visibleText(scenario.dashboard)

        // Exercise a failed logout first: stay authenticated and offer retry.
        // Then hold an already-authenticated GraphQL response across logout.
        // The new document must not consume it or display the previous identity.
        await page.route('**/api/auth/logout', route => route.abort('failed'), { times: 1 })
        await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
        await visibleText('Nie udało się wylogować. Spróbuj ponownie.')
        await page.locator('.ant-notification-notice-close').click()
        assert.match(page.url(), /\/home$/)
        await visibleText(new RegExp('Demo – ' + scenario.role))
        let releaseOldResponse
        let oldResponseReady
        const ready = new Promise(resolve => { oldResponseReady = resolve })
        const hold = new Promise(resolve => { releaseOldResponse = resolve })
        let held = false
        const delayOneDashboardRead = async route => {
          const operation = route.request().postDataJSON()?.operationName
          if (held || operation === 'CurrentUser') return route.continue()
          held = true
          try {
            const response = await route.fetch()
            oldResponseReady()
            await hold
            await route.fulfill({ response })
          } catch { /* document replacement may cancel the request */ }
        }
        await page.route('**/graphql', delayOneDashboardRead)
        // Reload creates a fresh dashboard query cache. CurrentUser is
        // deliberately not held, so the authenticated menu stays usable.
        await page.reload()
        await page.locator('[class*="navigationDetails"]').getByText('Demo – ' + scenario.role, { exact: false }).waitFor({ state: 'visible' })
        await Promise.race([ready, new Promise((_, reject) => {
          const timer = setTimeout(() => reject(new Error('Delayed request did not reach server')), 10000)
          timer.unref()
        })])
        try {
          await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
          await page.waitForURL('**/login')
          await visibleText('Wypróbuj Trashbin Manager')
        } finally {
          releaseOldResponse()
          await page.unroute('**/graphql', delayOneDashboardRead)
        }
        assert.equal(await page.locator('[class*="navigationDetails"]').getByText(new RegExp('Demo – ' + scenario.role)).count(), 0)
        assert.ok(!(await context.cookies()).some(cookie => ['access_token', 'refresh_token'].includes(cookie.name)))
        await page.reload()
        await visibleText('Wypróbuj Trashbin Manager')
        await page.goto(base + scenario.denied)
        await page.waitForURL('**/login')
        await visibleText('Wypróbuj Trashbin Manager')

        // Same cookie jar, same tab: change to the next role and prove both
        // identity and menu survive reload without carrying over old data.
        const nextScenario = scenarios[(scenarios.indexOf(scenario) + 1) % scenarios.length]
        await page.getByRole('button', { name: nextScenario.role, exact: true }).click()
        await page.waitForURL('**/home')
        await page.locator('[class*="navigationDetails"]').getByText('Demo – ' + nextScenario.role, { exact: false }).waitFor({ state: 'visible' })
        await visibleText(nextScenario.dashboard)
        assert.equal(await page.locator('[class*="navigationDetails"]').getByText(new RegExp('Demo – ' + scenario.role)).count(), 0)
        const assertNextMenu = async () => {
          const paths = await page.locator('header nav a').evaluateAll(links => links.map(link => new URL(link.href).pathname))
          assert.deepEqual(paths, navigation[nextScenario.role])
        }
        await assertNextMenu()
        await page.reload()
        await page.locator('[class*="navigationDetails"]').getByText('Demo – ' + nextScenario.role, { exact: false }).waitFor({ state: 'visible' })
        await visibleText(nextScenario.dashboard)
        await assertNextMenu()
        await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
        await page.waitForURL('**/login')
        await visibleText('Wypróbuj Trashbin Manager')
        assert.deepEqual(errors, [], scenario.role + ': browser errors')
        assert.deepEqual(serverErrors, [], scenario.role + ': HTTP 5xx')
      } catch (error) {
        console.error('UI failure', scenario.role, page.url(), await page.locator('body').innerText().catch(() => '[no body]'), { errors, serverErrors })
        throw error
      }
      await context.close()
      console.log('PASS UI role', scenario.role)
    }
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
