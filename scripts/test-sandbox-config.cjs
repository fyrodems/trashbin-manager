const test = require('node:test')
const assert = require('node:assert/strict')
const { sandboxConfig } = require('../server/dist/src/sandbox/config')
function envForPoc() {
  const values = {
    SANDBOX_POC: 'true', NODE_ENV: 'development', DEMO_MODE: 'true', RENDER: 'false',
    DATABASE_URL: 'postgresql://trashbin_demo_reader:local@127.0.0.1:5432/trashbin_demo', PORT:'4018', SANDBOX_SLOTS:'2',
  }
  for(const i of [1,2]) for(const kind of ['runtime','control','reset']) {
    values[`SANDBOX_SLOT_${i}_${kind.toUpperCase()}_URL`]=`postgresql://trashbin_slot${i}_${kind}:local@127.0.0.1:5432/trashbin_sandbox_slot${i}`
  }
  return values
}
test('prototype is opt-in, local-only, fixed to distinct least-privilege roles and bounded pools', () => {
  const original = {...process.env}
  try {
    delete process.env.SANDBOX_POC
    assert.equal(sandboxConfig(),null)
    Object.assign(process.env,envForPoc())
    const config=sandboxConfig()
    assert.equal(config.slots.length,2)
    assert.equal(config.origin,'http://127.0.0.1:4018')
    for(const slot of config.slots) for(const kind of ['runtime','control','reset']) {
      const url=new URL(slot[kind]); assert.equal(url.searchParams.get('connection_limit'),'1')
      assert.equal(url.pathname,`/trashbin_sandbox_slot${slot.id}`)
    }
    for(const overrides of [
      {NODE_ENV:'production'}, {RENDER:'true'}, {DEMO_MODE:'false'}, {SANDBOX_SLOTS:'5'},
      {DATABASE_URL:'postgresql://x:x@remote.invalid:5432/trashbin_demo'},
      {SANDBOX_SLOT_1_RUNTIME_URL:envForPoc().SANDBOX_SLOT_2_RUNTIME_URL},
      {SANDBOX_SLOT_1_CONTROL_URL:envForPoc().SANDBOX_SLOT_1_RUNTIME_URL},
    ]) {
      Object.assign(process.env,envForPoc(),overrides)
      assert.throws(()=>sandboxConfig())
    }
  } finally {
    for(const key of Object.keys(process.env)) if(!(key in original)) delete process.env[key]
    Object.assign(process.env,original)
  }
})
test('domain, authentication helpers and sandbox code cannot import the master singleton', () => {
  const fs=require('node:fs'), path=require('node:path')
  const root=path.resolve(__dirname,'../server/src')
  function walk(dir) {
    return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(dir,entry.name)):[path.join(dir,entry.name)])
  }
  for(const name of ['graphql','services','sandbox','auth/helpers','utils']) for(const file of walk(path.join(root,name))) {
    if(!file.endsWith('.ts'))continue
    assert.doesNotMatch(fs.readFileSync(file,'utf8'), /from\s+['"][^'"]*\/db['"]/, path.relative(root,file))
  }
})
test('hosted sandbox requires exact HTTPS Render origin, independent Neon endpoint and restricted credentials', () => {
  const original = {...process.env}
  try {
    const host='ep-sandbox-abc.c-10.eu-central-1.aws.neon.tech'
    const origin='https://demo.onrender.com'
    Object.assign(process.env,envForPoc(),{SANDBOX_POC:'false',SANDBOX_RELEASE:'true',NODE_ENV:'production',RENDER:'true',RENDER_EXTERNAL_URL:origin,SANDBOX_ORIGIN:origin,SANDBOX_NEON_HOST:host,DATABASE_URL:'postgresql://trashbin_demo_reader:secret@ep-master-xyz.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require'})
    for (const i of [1,2]) for (const kind of ['runtime','control','reset']) process.env[`SANDBOX_SLOT_${i}_${kind.toUpperCase()}_URL`]=`postgresql://trashbin_slot${i}_${kind}:secret@${host}/trashbin_sandbox_slot${i}?sslmode=require`
    const good={...process.env}
    assert.equal(sandboxConfig().hosted,true)
    assert.equal(sandboxConfig().origin,origin)
    for (const overrides of [
      {SANDBOX_ORIGIN:'http://demo.onrender.com'},{SANDBOX_ORIGIN:'https://other.onrender.com'},{SANDBOX_POC:'true'},
      {DATABASE_URL:`postgresql://trashbin_demo_reader:secret@${host}/neondb?sslmode=require`},
      {DATABASE_URL:'postgresql://owner:secret@ep-master-xyz.c-10.eu-central-1.aws.neon.tech/neondb'},
      {SANDBOX_SLOT_1_RUNTIME_URL:good.SANDBOX_SLOT_2_RUNTIME_URL},
      {SANDBOX_SLOT_1_RUNTIME_URL:good.SANDBOX_SLOT_1_RUNTIME_URL.replace('sslmode=require','sslmode=disable')},
      {SANDBOX_SLOT_1_RUNTIME_URL:good.SANDBOX_SLOT_1_RUNTIME_URL+'&options=bad'},
      {RENDER:'false'}
    ]) { Object.assign(process.env,good,overrides); assert.throws(()=>sandboxConfig()) }
  } finally { for(const key of Object.keys(process.env)) if(!(key in original)) delete process.env[key]; Object.assign(process.env,original) }
})
