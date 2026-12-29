/* PR A regressions: isolated synthetic demo only (same runtime as smoke-ui). */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const op = route => route.request().postDataJSON()?.operationName
const errorResponse = route => route.fulfill({ json: { data: null, errors: [{ message: 'Test failure' }] } })
const wait = (page, text) => page.getByText(text, { exact: true }).first().waitFor({ state: 'visible' })
async function main() {
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    page.setDefaultTimeout(20000)
    let writes = 0
    page.on('request', request => {
      if (request.url().endsWith('/graphql') && /^\s*mutation\b/.test(request.postDataJSON()?.query ?? '')) writes++
    })
    // Failed and malformed discovery may never expose the login/registration form.
    for (const [status, json] of [[503, { enabled: false }], [200, {}]]) {
      let discoveryAttempts = 0
      await page.route('**/api/demo', route => { discoveryAttempts++; return route.fulfill({ status, json }) })
      await page.goto(base + '/login')
      await wait(page, 'Nie udało się pobrać konfiguracji demo.')
      await page.waitForLoadState('networkidle')
      assert.equal(discoveryAttempts, 1, 'Failed discovery stays failed until explicit retry')
      assert.equal(await page.getByRole('button', { name: 'Zaloguj', exact: true }).count(), 0)
      await page.unroute('**/api/demo')
      await page.getByRole('button', { name: 'Ponów' }).click()
      await wait(page, 'Wypróbuj Trashbin Manager')
    }
    await page.goto(base + '/register')
    await page.waitForURL('**/login')
    await wait(page, 'Wypróbuj Trashbin Manager')
    const operations = []
    page.on('request', request => { if (request.url().endsWith('/graphql')) operations.push(request.postDataJSON()?.operationName) })
    await page.getByRole('button', { name: 'Urzędnik', exact: true }).click()
    await page.waitForURL('**/home')
    await wait(page, 'Zmiany oczekujące na potwierdzenie')
    await page.waitForLoadState('networkidle')
    assert.equal(operations.filter(name => /^OfficialAddressInfoApplicationGet/.test(name)).length, 1)
    assert.equal(new Set(operations.filter(name => /^Official.*ApplicationGet$/.test(name))).size, 5)
    await page.getByLabel('Szukaj wniosków').fill('NIEISTNIEJACY')
    await page.waitForTimeout(500)
    await page.waitForLoadState('networkidle')
    assert.equal(operations.filter(name => /^OfficialAddressInfoApplicationGet/.test(name)).length, 2)
    await page.goto(base + '/create-user')
    await wait(page, 'Tworzenie kont jest niedostępne w trybie tylko do odczytu.')
    await page.goto(base + '/users')
    const resident = page.getByRole('link', { name: /Mieszkaniec Demo/ })
    await resident.click()
    await wait(page, 'Dane użytkownika')
    const original = page.url()
    // Change URL within the same document without unmounting the router.
    let release
    const hold = new Promise(resolve => { release = resolve })
    let requested
    const incoming = new Promise(resolve => { requested = resolve })
    await page.route('**/graphql', async route => {
      if (op(route) !== 'OfficialUserGet') return route.continue()
      requested(); await hold; await errorResponse(route)
    })
    await page.evaluate(() => {
      history.pushState(history.state, '', '/user/2147483647')
      dispatchEvent(new PopStateEvent('popstate', { state: history.state }))
    })
    await Promise.race([incoming, new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('Selected-resident operation never initiated')), 15000); timer.unref() })])
    assert.equal(await page.getByText('Dane użytkownika', { exact: true }).count(), 0)
    release()
    await wait(page, 'Nie udało się pobrać danych.')
    assert.equal(await page.getByText('Dane użytkownika', { exact: true }).count(), 0)
    await page.unroute('**/graphql')
    await page.goto(original)
    await wait(page, 'Dane użytkownika')
    await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
    await page.waitForURL('**/login')
    await page.getByRole('button', { name: 'Mieszkaniec', exact: true }).click()
    await page.waitForURL('**/home')
    await wait(page, 'Umowy')
    await wait(page, 'Aktywna')
    assert.equal(await page.getByText('Aktywna', { exact: true }).count(), 1)
    await page.goto(base + '/profile')
    await page.getByRole('button', { name: 'Zmień hasło' }).waitFor()
    assert.equal(await page.getByRole('button', { name: 'Zmień hasło' }).isDisabled(), true)
    // A partial response is an error, not a complete list or a false empty state.
    async function switchRole(name) {
      await page.getByRole('button', { name: 'Wyloguj', exact: true }).click()
      await page.waitForURL('**/login')
      await page.getByRole('button', { name, exact: true }).click()
      await page.waitForURL('**/home')
    }
    await switchRole('Firma')
    await page.route('**/graphql', route => op(route) === 'CompanyDumpstersGet'
      ? route.fulfill({ json: { data: { company: { dumpsters: { get: [] } } }, errors: [{ message: 'Test partial result' }] } })
      : route.continue())
    await page.goto(base + '/company-dumpsters')
    await wait(page, 'Nie udało się pobrać danych.')
    assert.equal(await page.getByText('Nie znaleziono altan śmietnikowych', { exact: true }).count(), 0)
    await page.unroute('**/graphql')
    await page.getByRole('button', { name: 'Ponów' }).click()
    await page.getByText(/Altana Parkowa/).first().waitFor()
    await switchRole('Administrator')
    await page.route('**/graphql', route => op(route) === 'AdminCardsOrdersGet' ? errorResponse(route) : route.continue())
    await page.reload()
    await wait(page, 'Nie udało się pobrać danych.')
    assert.equal(await page.getByText('Brak oczekujących zamówień', { exact: true }).count(), 0)
    await page.unroute('**/graphql')
    await page.getByRole('button', { name: 'Ponów' }).click()
    await page.getByText('Demo – Firma', { exact: true }).first().waitFor()
    assert.equal(writes, 0)
    await context.close()
    console.log('Stage 7A browser regressions passed')
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
