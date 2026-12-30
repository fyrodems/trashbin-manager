/** Read-only hosted connectivity check. Never points at the deployed demo. */
const assert = require('node:assert/strict')
const { PrismaClient } = require('../server/node_modules/@prisma/client')
const host = 'ep-tiny-truth-bh7pls7j.c-10.eu-central-1.aws.neon.tech'
const kinds = ['runtime', 'control', 'reset']
function credentials(i, kind, pooled) {
  const key = `SANDBOX_SLOT_${i}_${kind.toUpperCase()}_URL`
  const supplied = process.env[key]
  if (!supplied) throw new Error(`Missing ${key}`)
  const url = new URL(supplied)
  assert.equal(url.protocol, 'postgresql:')
  assert.ok([host, host.replace('.', '-pooler.')].includes(url.hostname), `${key}: expected isolated Neon endpoint`)
  url.hostname = host
  assert.equal(url.pathname, `/trashbin_sandbox_slot${i}`)
  assert.equal(url.username, `trashbin_slot${i}_${kind}`)
  assert.ok(url.password && (!url.port || url.port === '5432'))
  assert.ok(['require', 'verify-full'].includes(url.searchParams.get('sslmode')))
  assert.ok(!url.hash)
  // Rebuild options instead of accepting arbitrary driver parameters.
  url.search = '?sslmode=require&connection_limit=1&connect_timeout=15&pool_timeout=15'
  if (pooled) url.hostname = host.replace('.', '-pooler.')
  return url
}
async function verify(url, i, kind, pooled) {
  const client = new PrismaClient({ datasourceUrl: url.toString() })
  const start = Date.now()
  try {
    // Interactive transaction exercises routing and transaction pooling without writes.
    await client.$transaction(async tx => {
      const [id] = await tx.$queryRaw`SELECT current_database() AS db, current_user AS role`
      assert.equal(id.db, `trashbin_sandbox_slot${i}`)
      assert.equal(id.role, `trashbin_slot${i}_${kind}`)
      if (kind === 'runtime') {
        const [row] = await tx.$queryRaw`SELECT count(*)::int AS n FROM public."Users" WHERE "users_ID" IN (4,5,6,7,9,10)`
        assert.equal(row.n, 6)
      }
      if (kind === 'control') {
        const [row] = await tx.$queryRaw`SELECT state FROM sandbox_control.lease`
        assert.ok(['free','leased','resetting','quarantined'].includes(row.state))
      }
      const [rights] = await tx.$queryRaw`SELECT has_database_privilege(current_user, ${`trashbin_sandbox_slot${3-i}`}, 'CONNECT') AS cross_connect`
      assert.equal(rights.cross_connect, false)
    }, {maxWait: 15000, timeout: 15000})
    console.log(JSON.stringify({ slot: i, kind, pooled, ms: Date.now()-start, ok: true }))
  } finally { await client.$disconnect() }
}
async function main() {
  // Validate all six before connecting to anything. No credential values are logged.
  const checks = []
  for (const i of [1,2]) for (const kind of kinds) for (const pooled of [false,true]) checks.push({ i, kind, pooled, url: credentials(i,kind,pooled) })
  for (const {i,kind,pooled,url} of checks) {
    try { await verify(url,i,kind,pooled) }
    catch (e) { console.error(JSON.stringify({slot:i,kind,pooled,ok:false,code:e.code || e.errorCode || e.name})); process.exitCode = 1 }
  }
}
main().catch(e=>{ console.error('Hosted sandbox check refused: missing or invalid isolated target configuration'); process.exitCode = 1 })
