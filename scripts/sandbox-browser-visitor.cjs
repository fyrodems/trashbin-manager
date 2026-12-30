/** Exercise the real capability form, with no mocked browser requests. Cookie
 * injection is only fixture setup; native role switching is covered separately. */
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fieldLabels = { id:'Rekord', targetId:'Powiązany rekord', communityId:'Gmina', accept:'Decyzja', typeId:'Rodzaj odpadu' }
const rates = {11:'Papier',12:'Bio',13:'Metale i tworzywa',14:'Szkło',15:'Zmieszane'}
async function createBrowserHarness(origin) {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})
  const sessions = new Map(), covered = new Set(), errors = []
  async function pageFor(visitor) {
    if (!sessions.has(visitor)) {
      const context = await browser.newContext({ viewport: {width: 1280, height: 900} })
      const page = await context.newPage()
      page.setDefaultTimeout(15000)
      page.on('pageerror', e => errors.push(e.message))
      sessions.set(visitor,{context,page,role:null})
    }
    const s = sessions.get(visitor)
    if (s.role !== visitor.role || !s.page.url().startsWith(origin)) {
      await s.context.clearCookies()
      await s.context.addCookies([...visitor.cookies].map(([name,value])=>({name,value,url:origin})))
      await s.page.goto(origin+'/home')
      await s.page.getByText('Operacje dostępne dla roli',{exact:true}).waitFor()
      s.role = visitor.role
    } else {
      // A repeated role login increments the role generation, even after restart.
      await s.context.addCookies([...visitor.cookies].map(([name,value])=>({name,value,url:origin})))
    }
    return s.page
  }
  async function command(visitor, kind, fields) {
    const page = await pageFor(visitor)
    const panel = page.getByTestId('sandbox-panel')
    const field = (name) => panel.getByTestId('sandbox-field-'+name)
    await panel.getByRole('combobox',{name:'Wybierz operację',exact:true}).click()
    const choices = page.waitForResponse(r=>r.url().includes('/api/demo/choices?kind='+kind) && r.request().method()==='GET')
    await page.getByTestId('sandbox-option-'+kind).click()
    const response = await choices
    assert.equal(response.status(),200,kind+' choices unavailable')
    const options = await response.json()
    for (const [key,value] of Object.entries(fields)) {
      if (key in fieldLabels) {
        let label
        if (key==='accept') label = kind==='SET_BIN' ? (value?'Pełny':'Pusty') : (value?'Akceptuj':'Odrzuć')
        else if (key==='typeId') label = rates[value]
        else {
          const option = options[key]?.find(o=>o.id===value)
          assert.ok(option,`${kind}: requested ${key}=${value} not reachable in selector`)
          label = `${option.label} (#${option.id})`
        }
        await field(key).getByRole('combobox').click()
        await page.getByRole('option',{name:label,exact:true}).click()
      } else {
        const input = field(key).locator('input')
        await input.fill(String(value))
      }
    }
    const committed = page.waitForResponse(r=>r.url().endsWith('/api/demo/command')&&r.request().method()==='POST')
    await panel.getByRole('button',{name:'Zapisz w sandboxie',exact:true}).click()
    const result = await committed
    const data = await result.json()
    assert.equal(result.status(),200,JSON.stringify({kind,data}))
    assert.deepEqual(result.request().postDataJSON().variables.input,{kind,...fields},kind+' actual browser submission')
    const id = data.data?.sandboxCommand?.id
    assert.ok(Number.isInteger(id),kind+' missing committed ID')
    await panel.getByText(new RegExp('Zapisano rekord #'+id+'\\.')).waitFor()
    covered.add(kind)
    console.log('BROWSER PASS',kind)
    return id
  }
  return {command,covered,async close(){await browser.close();assert.deepEqual(errors,[],'Unhandled browser errors')}}
}
module.exports={ createBrowserHarness }
