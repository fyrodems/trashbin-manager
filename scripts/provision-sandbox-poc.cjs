// Disposable PostgreSQL only. No hosted target, no destructive retry.
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
function adminUrl() {
  const url = new URL(process.env.SANDBOX_ADMIN_URL || process.env.DATABASE_URL || '')
  if (process.env.SANDBOX_POC !== 'true' || process.env.NODE_ENV === 'production' ||
      !['127.0.0.1', 'localhost'].includes(url.hostname) || url.pathname !== '/trashbin_demo' ||
      url.username !== 'postgres' || !url.password || url.search || url.hash) {
    throw new Error('Refusing to provision outside an explicit disposable local PostgreSQL cluster')
  }
  url.hostname = '127.0.0.1'
  return url
}
function databaseUrl(db, user, password) {
  const url = adminUrl()
  url.pathname = '/' + db
  if (user) url.username = user
  if (password) url.password = password
  return url.toString()
}
const role = (i, kind) => `trashbin_slot${i}_${kind}`
const password = (i, kind) => `local-poc-${i}-${kind}-only`
const db = i => `trashbin_sandbox_slot${i}`
function psql(url, ...args) {
  return execFileSync('psql', [url, '--no-psqlrc', '-v', 'ON_ERROR_STOP=1', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}
function sandboxEnv() {
  const env = { SANDBOX_POC: 'true', SANDBOX_SLOTS: '2' }
  for (const i of [1, 2]) for (const kind of ['runtime', 'control', 'reset']) {
    env[`SANDBOX_SLOT_${i}_${kind.toUpperCase()}_URL`] = databaseUrl(db(i), role(i, kind), password(i, kind))
  }
  return env
}
function provision() {
  const master = databaseUrl('trashbin_demo')
  const postgres = databaseUrl('postgres')
  // Refuse to clone a non-synthetic or incomplete template. Canonical and
  // reserved fixture IDs exactly match the existing seed's contract.
  const safe = psql(master, '-Atc', `SELECT count(*) FILTER (WHERE "users_ID"="users_typeID" AND "users_ID" IN (4,5,6,7,9,10) AND users_login='role-'||"users_ID"||'@demo.invalid' AND "users_identificationNumber"='DEMO-'||"users_ID" AND "users_statusID"=1)=6
    AND bool_and(("users_ID"="users_typeID" AND "users_ID" IN (4,5,6,7,9,10) AND users_login='role-'||"users_ID"||'@demo.invalid' AND "users_identificationNumber"='DEMO-'||"users_ID" AND "users_statusID"=1)
    OR (users_login='fixture-'||"users_typeID"||'-'||"users_ID"||'@demo.invalid' AND "users_identificationNumber"='DEMO-FIXTURE-'||"users_ID" AND "users_statusID" IN (1,2,3) AND
      (("users_typeID"=4 AND "users_ID" BETWEEN 10001 AND 10125) OR ("users_typeID"=9 AND "users_ID" BETWEEN 11001 AND 11012) OR ("users_typeID"=10 AND "users_ID" BETWEEN 12001 AND 12008) OR ("users_typeID"=5 AND "users_ID" BETWEEN 12501 AND 12505))))
    FROM "Users"`).trim()
  if (safe !== 't') throw new Error('Template identities are not the approved synthetic fixture')
  // These changes are only for the disposable CI/local master. Never run this
  // provisioning against the deployed master, even if its data is synthetic.
  psql(postgres, '-c', 'REVOKE CONNECT ON DATABASE trashbin_demo FROM PUBLIC; GRANT CONNECT ON DATABASE trashbin_demo TO trashbin_demo_reader')
  for (const i of [1, 2]) {
    for (const kind of ['runtime', 'control', 'reset']) {
      psql(postgres, '-c', `CREATE ROLE ${role(i, kind)} LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '${password(i, kind)}'`)
    }
    psql(postgres, '-c', `CREATE DATABASE ${db(i)} TEMPLATE trashbin_demo`)
    psql(postgres, '-c', `REVOKE ALL ON DATABASE ${db(i)} FROM PUBLIC; GRANT CONNECT ON DATABASE ${db(i)} TO ${['runtime','control','reset'].map(k=>role(i,k)).join(', ')}`)
    psql(databaseUrl(db(i)), '-v', `runtime=${role(i,'runtime')}`, '-v', `control=${role(i,'control')}`, '-v', `reset=${role(i,'reset')}`,
      '-f', path.join(root, 'server/prisma/sandbox/provision-slot.sql'))
  }
  // Both slots were cloned from the same exact fixture, including the anchor.
  const hashes = [1, 2].map(i => psql(databaseUrl(db(i)), '-Atc', 'SELECT fingerprint FROM sandbox_control.fixture_meta').trim())
  if (!hashes[0] || hashes[0] !== hashes[1]) throw new Error('Fixture fingerprints differ')
  console.log('Provisioned two isolated disposable slots with identical fixtures.')
}
if (require.main === module) provision()
module.exports = { provision, databaseUrl, sandboxEnv, psql, db, role, password }
