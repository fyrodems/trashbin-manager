const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const roles = {
  4: ['/home','/profile','/statistics','/cards','/applications'],
  5: ['/home','/users','/user/4','/create-user','/dumpster','/archived-applications'],
  6: ['/home','/users','/user/4','/create-user','/officials','/dumpster','/archived-applications'],
  7: ['/home'],
  9: ['/home','/company-profile','/company-dumpsters','/cards','/card-orders'],
  10: ['/home','/company-profile','/company-occupants','/company-dumpsters','/cards','/card-orders'],
}
const widths = [1440, 1024, 768, 390, 320]
const results = []
async function check(page, route, width, role) {
  await page.setViewportSize({width,height:900})
  await page.goto(base+route,{waitUntil:'networkidle'})
  await page.locator('main h1').first().waitFor()
  assert.equal(new URL(page.url()).pathname,route)
  assert.equal(await page.getByText(/^BAL$/).count(),0)
  const measurement = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: innerWidth,
    escaped: [...document.querySelectorAll('main input, main select, main button')].filter(el => {
      const r=el.getBoundingClientRect()
      if (!r.width || !r.height || getComputedStyle(el).visibility==='hidden') return false
      // Intentional contained scrolling (tables and tabs) is allowed.
      for(let p=el.parentElement;p;p=p.parentElement) {
        if (['auto','scroll'].includes(getComputedStyle(p).overflowX) && p.scrollWidth>p.clientWidth) return false
      }
      return r.right>innerWidth+1 || r.left < -1
    }).map(el=>el.getAttribute('aria-label')||el.textContent||el.name),
    unexplained: [...document.querySelectorAll('main button:disabled')].filter(el=>
      el.getBoundingClientRect().width && !el.getAttribute('aria-describedby') &&
      !el.closest('.ant-pagination') && !el.closest('.ant-table-pagination')).map(el=>el.textContent)
  }))
  const key=role+' '+width+' '+route
  if (measurement.document>width || measurement.escaped.length || measurement.unexplained.length) results.push({key,...measurement})
  if(process.env.SCREENSHOT_DIR && [1440,390].includes(width)){
    fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true})
    await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,role+'-'+width+route.replaceAll('/','-')+'.jpg'),type:'jpeg',quality:70,animations:'disabled'})
  }
  console.log(key, JSON.stringify(measurement))
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
 try {
  const guest=await browser.newContext()
  try {
    const page=await guest.newPage()
    for(const width of widths) for(const route of ['/','/login']) await check(page,route,width,'guest')
  }finally{await guest.close()}
  for(const [role,routes] of Object.entries(roles)){
   const ctx=await browser.newContext({reducedMotion:'reduce'})
   try {
    assert.ok((await ctx.request.post(base+'/api/demo/login',{data:{role:Number(role)}})).ok())
    const page=await ctx.newPage()
    const errors=[]
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => {if(r.url().startsWith(base) && r.status()>=500) errors.push(r.url()+' '+r.status())})
    for(const width of widths) for(const route of routes) await check(page,route,width,role)
    if(role==='4'){
      await check(page,'/profile',390,role)
      for(const name of ['Korespondencyjny','Zamieszkania','Zameldowania']) await page.getByText(name,{exact:true}).first().click()
      const action=page.locator('.disabled-action').first()
      await action.focus()
      await page.getByRole('tooltip').first().waitFor()
      await action.click()
    }
    if(role==='10'){
      await check(page,'/company-dumpsters',320,role)
      const contract=page.getByText(/^Umowa nr /).first()
      await contract.click()
      const archive=page.getByRole('button',{name:'Archiwizuj umowę',exact:true}).first()
      await archive.waitFor()
      const bounds=await archive.boundingBox()
      assert.ok(bounds && bounds.x>=0 && bounds.x+bounds.width<=320)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    assert.deepEqual(errors, [], role)
   }finally{await ctx.close()}
  }
 } finally {await browser.close()}
 assert.deepEqual(results,[],'Responsive audit failures')
}
main().catch(e=>{console.error(e);process.exitCode=1})
