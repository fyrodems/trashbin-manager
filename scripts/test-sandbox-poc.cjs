/** Real API and PostgreSQL permission/isolation tests. Disposable local DB only. */
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { createHash } = require('node:crypto')
const { databaseUrl, sandboxEnv, psql, db, role, password } = require('./provision-sandbox-poc.cjs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const port = 4018
const origin = `http://127.0.0.1:${port}`
const query = '{ user { info { get { userType basicInfo { users_ID users_name users_statusID } } } } }'
const admin = i => databaseUrl(db(i))
const runtime = i => databaseUrl(db(i), role(i,'runtime'), password(i,'runtime'))
const masterReader = databaseUrl('trashbin_demo', 'trashbin_demo_reader', 'ci-reader-only')
let child, logs = ''
const env = { ...process.env, ...sandboxEnv(), DATABASE_URL: masterReader, DEMO_MODE: 'true', NODE_ENV: 'development',
  PORT: String(port), ACCESS_TOKEN_SECRET: 'local-sandbox-test-secret',
  REFRESH_TOKEN_SECRET: 'local-sandbox-test-refresh', ACCESS_TOKEN_EXPIRES_IN: '1h', REFRESH_TOKEN_EXPIRES_IN: '1d' }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
async function start(overrides = {}) {
  child = spawn(process.execPath, ['start.cjs'], { cwd: path.join(root,'server'), env: { ...env, ...overrides }, stdio: ['ignore','pipe','pipe'] })
  child.stdout.on('data', x => { logs += x })
  child.stderr.on('data', x => { logs += x })
  for (let i=0;i<80;i++) {
    if (child.exitCode !== null) throw new Error('Sandbox process exited')
    try { if ((await fetch(origin+'/api/health')).ok) return } catch {}
    await wait(250)
  }
  throw new Error('Sandbox startup timed out')
}
async function stop() {
  if (child && child.exitCode === null) {
    const exited = once(child, 'exit')
    child.kill()
    await exited
  }
  child = null
}
class Visitor {
  constructor() { this.cookies = new Map() }
  header() { return [...this.cookies].map(([k,v])=>k+'='+v).join('; ') }
  async request(route, body, options = {}) {
    const headers = { Cookie: options.cookie ?? this.header() }
    if (body !== undefined) {
      headers['Content-Type']='application/json'
      headers.Origin=options.origin ?? origin
    }
    const response = await fetch(origin+route, { method: body === undefined ? 'GET' : 'POST',
      headers, ...(body === undefined ? {} : {body:JSON.stringify(body)}), signal: AbortSignal.timeout(30000) })
    if (!options.noCookies) for (const raw of response.headers.getSetCookie()) {
      const pair = raw.split(';')[0]
      const index = pair.indexOf('='), key = pair.slice(0,index), value=pair.slice(index+1)
      if (value) this.cookies.set(key,value); else this.cookies.delete(key)
    }
    const data = await response.text()
    let json; try { json=JSON.parse(data) } catch { json=data }
    return { status:response.status, data:json }
  }
  async login(role) { const result=await this.request('/api/demo/login',{role}); assert.equal(result.status,200,JSON.stringify(result)); }
  async current() {
    const response=await this.request('/graphql',{query})
    assert.equal(response.status,200,JSON.stringify(response))
    assert.equal(response.data.errors,undefined,JSON.stringify(response))
    return response.data.data.user.info.get
  }
}
function sql(url, statement) { return psql(url,'-Atc',statement).trim() }
function mustDeny(url, statement) {
  assert.throws(()=>psql(url,'-Atc',statement), /Command failed|permission denied|not permitted|access denied/i)
}
const currentFingerprint = i => sql(admin(i),"SELECT sandbox_control.fingerprint('public')")
const state = i => sql(admin(i),'SELECT state FROM sandbox_control.lease')
async function main() {
  // Ensure exact-clone fingerprints and independent DB-level credentials.
  const fp = currentFingerprint(1)
  assert.equal(currentFingerprint(2),fp)
  for(const i of [1,2]) {
    const other=3-i
    for (const kind of ['runtime','control','reset']) {
      mustDeny(databaseUrl(db(other),role(i,kind),password(i,kind)),'SELECT 1')
      mustDeny(databaseUrl('trashbin_demo',role(i,kind),password(i,kind)),'SELECT 1')
    }
    mustDeny(runtime(i),'SELECT * FROM sandbox_control.lease')
    mustDeny(runtime(i),'SELECT * FROM sandbox_fixture."Users"')
    mustDeny(runtime(i),'UPDATE public."Users" SET users_login=users_login WHERE false')
    mustDeny(runtime(i),'CREATE TABLE public.forbidden_test(i int)')
    mustDeny(runtime(i),'SELECT sandbox_control.restore_fixture(0,NULL)')
    mustDeny(databaseUrl(db(i),role(i,'reset'),password(i,'reset')),'SELECT * FROM public."Users"')
    mustDeny(databaseUrl(db(i),role(i,'control'),password(i,'control')),'SELECT * FROM public."Users"')
  }
  const masterName=sql(masterReader,'SELECT users_name FROM "Users" WHERE "users_ID"=4')
  await start()
  const a=new Visitor(),b=new Visitor(),c=new Visitor()
  assert.equal((await a.request('/api/demo/start',{}, {origin:'https://example.invalid'})).status,403)
  const starts=await Promise.all([a.request('/api/demo/start',{}),b.request('/api/demo/start',{})])
  assert.deepEqual(starts.map(r=>r.status),[201,201])
  assert.equal((await c.request('/api/demo/start',{})).status,503)
  await Promise.all([a.login(4),b.login(4)])
  assert.equal((await a.current()).basicInfo.users_name,masterName)
  assert.equal((await b.current()).basicInfo.users_name,masterName)
  const aOld=a.header()
  const aRole=a.cookies.get('sandbox_role')
  assert.equal((await a.request('/api/demo/probe',{name:'POC-ALPHA'})).status,200)
  assert.equal((await a.current()).basicInfo.users_name,'POC-ALPHA')
  assert.equal((await b.current()).basicInfo.users_name,masterName)
  assert.equal(sql(masterReader,'SELECT users_name FROM "Users" WHERE "users_ID"=4'),masterName)
  assert.equal((await b.request('/graphql',{query},{cookie:'sandbox_session='+b.cookies.get('sandbox_session')+'; sandbox_role='+aRole,noCookies:true})).status,401)
  assert.equal((await a.request('/graphql',{query:'mutation { user { __typename } }'})).status,403)
  assert.equal((await a.request('/graphql',[{query},{query}])).status,400)
  const schema=await a.request('/graphql',{query:'{ __schema { queryType { name } } }'})
  assert.ok(schema.data.errors?.length, 'introspection denied in prototype')
  const hashA=createHash('sha256').update(a.cookies.get('sandbox_session')).digest('hex')
  const aSlot=[1,2].find(i=>sql(admin(i),`SELECT count(*) FROM sandbox_control.lease WHERE lease_hash='${hashA}'`)==='1')
  assert.ok(aSlot)
  const bSlot=3-aSlot
  const passive=sql(admin(aSlot),'SELECT idle_expires_at::text FROM sandbox_control.lease')
  await a.request('/api/demo/status')
  await a.current()
  assert.equal(sql(admin(aSlot),'SELECT idle_expires_at::text FROM sandbox_control.lease'),passive)
  // A command extends the idle window, but not the absolute expiry.
  const absolute = sql(admin(aSlot),'SELECT expires_at::text FROM sandbox_control.lease')
  psql(admin(aSlot),'-c',"UPDATE sandbox_control.lease SET idle_expires_at=clock_timestamp()+interval '1 minute'")
  assert.equal((await a.request('/api/demo/probe',{name:'POC-ALPHA'})).status,200)
  assert.equal(sql(admin(aSlot),'SELECT expires_at::text FROM sandbox_control.lease'),absolute)
  assert.equal(sql(admin(aSlot),"SELECT idle_expires_at > clock_timestamp()+interval '40 minutes' FROM sandbox_control.lease"),'t')
  for(const roleId of [5,6,7,9,10,4]) {
    await a.login(roleId)
    assert.equal((await a.current()).userType,roleId)
    if(roleId!==4) assert.equal((await a.request('/api/demo/probe',{name:'POC-DENIED'})).status,401)
  }
  assert.equal((await a.request('/graphql',{query},{cookie:aOld,noCookies:true})).status,401)
  assert.equal((await a.current()).basicInfo.users_name,'POC-ALPHA')
  const priorLogout=a.header()
  assert.equal((await a.request('/api/auth/logout',{})).status,200)
  assert.equal((await a.request('/graphql',{query},{cookie:priorLogout,noCookies:true})).status,401)
  await a.login(4)
  // Restart loses all process memory, but not the lease or data.
  await stop(); await start()
  assert.equal((await a.current()).basicInfo.users_name,'POC-ALPHA')
  assert.equal((await b.current()).basicInfo.users_name,masterName)
  // A real slot transaction takes the same lease row lock as API execution.
  // Concurrent reset must not truncate while it is held.
  const [gen,ver]=sql(admin(aSlot),'SELECT generation, role_version FROM sandbox_control.lease').split('|')
  const holder=spawn('psql',[runtime(aSlot),'-v','ON_ERROR_STOP=1','-c',
    `BEGIN; SELECT sandbox_control.lock_lease('${hashA}',${gen},${ver},4); SELECT pg_sleep(2.5); COMMIT;`],
    {stdio:['ignore','ignore','pipe']})
  const holderExit=once(holder,'exit')
  let entered=false
  for(let i=0;i<30;i++){
    if(Number(sql(admin(aSlot),`SELECT count(*) FROM pg_stat_activity WHERE usename='${role(aSlot,'runtime')}' AND state='active' AND query LIKE '%pg_sleep%'`))>0){entered=true;break}
    await wait(50)
  }
  assert.ok(entered,'transaction held the lease')
  assert.equal((await a.request('/api/demo/reset',{})).status,503)
  assert.equal((await holderExit)[0],0)
  assert.equal((await a.current()).basicInfo.users_name,'POC-ALPHA')
  const beforeReset=a.header()
  const startReset=performance.now()
  assert.equal((await a.request('/api/demo/reset',{})).status,200)
  const resetMs=Math.round(performance.now()-startReset)
  assert.equal((await a.request('/graphql',{query},{cookie:beforeReset,noCookies:true})).status,401)
  await a.login(4)
  assert.equal((await a.current()).basicInfo.users_name,masterName)
  assert.equal(currentFingerprint(aSlot),fp)
  assert.equal((await b.current()).basicInfo.users_name,masterName)
  // Force expiry via the disposable owner; the visitor cannot supply expiry.
  psql(admin(bSlot),'-c',"UPDATE sandbox_control.lease SET idle_expires_at=clock_timestamp()-interval '1 second'")
  assert.equal((await b.request('/api/demo/status')).data.mode,'read-only')
  assert.equal((await b.request('/graphql',{query})).status,401)
  assert.equal((await c.request('/api/demo/start',{})).status,201)
  await c.login(4)
  assert.equal((await c.current()).basicInfo.users_name,masterName)
  assert.equal(currentFingerprint(bSlot),fp)
  assert.equal((await b.request('/graphql',{query})).status,401)
  // Absolute expiry wins even if inactivity is still in the future.
  psql(admin(bSlot),'-c',"UPDATE sandbox_control.lease SET expires_at=clock_timestamp()-interval '1 second'")
  assert.equal((await c.request('/graphql',{query})).status,401)
  const d=new Visitor()
  assert.equal((await d.request('/api/demo/start',{})).status,201)
  await d.login(4)
  assert.equal((await d.current()).basicInfo.users_name,masterName)
  // Quarantine on deliberately corrupted snapshot; no old token or new user can read it.
  psql(admin(aSlot),'-c',"UPDATE sandbox_fixture.\"Users\" SET users_name='BROKEN' WHERE \"users_ID\"=4")
  assert.equal((await a.request('/api/demo/reset',{})).status,503)
  assert.equal(state(aSlot),'quarantined')
  assert.equal((await new Visitor().request('/api/demo/start',{})).status,503)
  assert.equal((await d.request('/api/demo/release',{})).status,200)
  assert.equal(state(bSlot),'free')
  assert.equal(currentFingerprint(bSlot),fp)
  // Restart with a quarantined slot must not recover it or leak its data.
  await stop(); await start()
  assert.equal(state(aSlot),'quarantined')
  assert.equal((await a.request('/api/demo/status')).data.mode,'read-only')
  const sizes=[1,2].map(i=>Number(sql(admin(i),'SELECT pg_database_size(current_database())')))
  const connectionCounts=sql(admin(bSlot), "SELECT count(*) FROM pg_stat_activity WHERE usename LIKE 'trashbin_slot%'")
  assert.ok(Number(connectionCounts)<=6, 'bounded slot connections')
  // Bad slot credentials must degrade to the existing read-only master.
  await stop()
  const wrong={}
  for (const i of [1,2]) {
    const key=`SANDBOX_SLOT_${i}_RUNTIME_URL`
    const url=new URL(env[key]); url.password='wrong-local-password'; wrong[key]=url.toString()
  }
  await start(wrong)
  const browse=new Visitor()
  assert.equal((await browse.request('/api/demo/status')).data.sandboxAvailable,false)
  assert.equal((await browse.request('/api/demo/start',{})).status,503)
  await browse.login(4)
  assert.equal((await browse.current()).basicInfo.users_name,masterName)
  console.log(JSON.stringify({slotConnections:Number(connectionCounts),ok:true, independentSlots:2, resetMs, slotBytes:sizes, sixRoles:true, restart:true, accessDenials:true, quarantine:true}))
}
main().catch(e=>{console.error(e);console.error(logs.slice(-6000));process.exitCode=1}).finally(stop)
