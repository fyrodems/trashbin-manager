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
