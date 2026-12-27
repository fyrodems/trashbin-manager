/* Install Playwright separately; see docs/DEVELOPMENT.md. Use a disposable demo database. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'

const scenarios = [
  { role: 'Mieszkaniec', dashboard: 'Umowy', link: 'Karty dostępu', route: '/cards', data: /Numer karty dostępu: DEMO-4/, denied: '/officials' },
  { role: 'Urzędnik', dashboard: 'Zmiany oczekujące na potwierdzenie', link: 'Altany śmietnikowe', route: '/dumpster', data: /Altana Gminna/, denied: '/officials' },
  { role: 'Superurzędnik', dashboard: 'Zmiany oczekujące na potwierdzenie', link: 'Lista urzędników', route: '/officials', data: 'Demo – Urzędnik', denied: '/company-occupants' },
  { role: 'Firma', dashboard: 'Statystki', link: 'Altany śmietnikowe', route: '/company-dumpsters', data: /Altana Parkowa/, denied: '/company-occupants' },
  { role: 'Spółdzielnia', dashboard: 'Statystki', link: 'Użytkownicy w spółdzielni', route: '/company-occupants', data: 'Demo – Mieszkaniec', denied: '/officials' },
  { role: 'Administrator', dashboard: 'Wnioski o pakiety kart', data: 'Demo – Firma', denied: '/company-dumpsters' },
]

const navigation = {
  Mieszkaniec: ['/profile', '/statistics', '/cards', '/applications'],
  Urzędnik: ['/users', '/create-user', '/dumpster', '/archived-applications'],
  Superurzędnik: ['/users', '/create-user', '/officials', '/dumpster', '/archived-applications'],
  Firma: ['/company-profile', '/company-dumpsters', '/cards', '/card-orders'],
  Spółdzielnia: ['/company-profile', '/company-occupants', '/company-dumpsters', '/cards', '/card-orders'],
  Administrator: [],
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
          assert.equal(await page.getByRole('button', { name: 'Następna' }).isDisabled(), true)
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

        // Logout returns to login and a full reload keeps the authenticated route protected.
        await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
        await page.waitForURL('**/login')
        await visibleText('Wypróbuj Trashbin Manager')
        await page.goto(base + '/home')
        await page.waitForURL('**/login')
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
