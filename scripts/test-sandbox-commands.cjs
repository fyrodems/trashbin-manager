/** Local/CI only, against fresh provisioned slots. No hosted database mutations. */
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')
const {
  databaseUrl,
  sandboxEnv,
  psql,
  db,
} = require('./provision-sandbox-poc.cjs')
const port = 4018,
  origin = `http://127.0.0.1:${port}`
const query =
  'mutation SandboxCommand($input: SandboxCommandInput!) { sandboxCommand(input: $input) { id } }'
let child,
  logs = ''
const advertised = new Set(),
  successful = new Set()
const sql = (i, q) => psql(databaseUrl(db(i)), '-Atc', q).trim()
const fp = (i) => sql(i, "SELECT sandbox_control.fingerprint('public')")
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
async function start() {
  child = spawn(process.execPath, ['start.cjs'], {
    cwd: path.resolve(__dirname, '../server'),
    env: {
      ...process.env,
      ...sandboxEnv(),
      DATABASE_URL: databaseUrl(
        'trashbin_demo',
        'trashbin_demo_reader',
        'ci-reader-only'
      ),
      DEMO_MODE: 'true',
      NODE_ENV: 'development',
      PORT: String(port),
      ACCESS_TOKEN_SECRET: 'local-sandbox-test-secret',
      REFRESH_TOKEN_SECRET: 'local-sandbox-test-refresh',
      ACCESS_TOKEN_EXPIRES_IN: '1h',
      REFRESH_TOKEN_EXPIRES_IN: '1d',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  child.stdout.on('data', (x) => (logs += x))
  child.stderr.on('data', (x) => (logs += x))
  for (let n = 0; n < 80; n++) {
    if (child.exitCode !== null) throw Error('server exited')
    try {
      if ((await fetch(origin + '/api/health')).ok) return
    } catch {}
    await pause(250)
  }
  throw Error('timeout')
}
async function stop() {
  if (child && child.exitCode === null) {
    let done = once(child, 'exit')
    child.kill()
    await done
  }
  child = null
}
class Visitor {
  constructor() {
    this.cookies = new Map()
  }
  async req(route, body, options = {}) {
    let headers = {
      Cookie:
        options.cookie ??
        [...this.cookies].map(([k, v]) => k + '=' + v).join('; '),
    }
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
      headers.Origin = options.origin ?? origin
    }
    let r = await fetch(origin + route, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(30000),
    })
    for (let line of r.headers.getSetCookie()) {
      let c = line.split(';')[0],
        idx = c.indexOf('=')
      if (c.slice(idx + 1)) this.cookies.set(c.slice(0, idx), c.slice(idx + 1))
      else this.cookies.delete(c.slice(0, idx))
    }
    return { status: r.status, data: await r.json() }
  }
  async login(role) {
    let r = await this.req('/api/demo/login', { role })
    assert.equal(r.status, 200, JSON.stringify(r))
    assert.ok(r.data.capabilities.length)
    for (const kind of r.data.capabilities) advertised.add(kind)
  }
  async command(kind, fields = {}, expected = 200, options = {}) {
    let r = await this.req(
      '/api/demo/command',
      {
        query,
        operationName: 'SandboxCommand',
        variables: { input: { kind, ...fields } },
      },
      options
    )
    assert.equal(r.status, expected, JSON.stringify({ kind, r }))
    if (r.status === 200) successful.add(kind)
    return r.data.data?.sandboxCommand?.id
  }
}
async function main() {
  let initial = fp(1)
  assert.equal(fp(2), initial)
  await start()
  let a = new Visitor(),
    b = new Visitor()
  assert.equal((await a.req('/api/demo/start', {})).status, 201)
  assert.equal((await b.req('/api/demo/start', {})).status, 201)
  await a.login(4)
  await b.login(4)
  const k = await a.command('REQUEST_CARD', { targetId: 3 })
  assert.equal(
    sql(
      1,
      `SELECT "cardsApplications_statusID" FROM "Cards_Applications" WHERE "cardsApplications_ID"=${k}`
    ),
    '9'
  )
  assert.equal(fp(2), initial)
  await a.command('REVIEW_CARD', { id: k, accept: true }, 409)
  await a.command('REQUEST_CARD', { targetId: 4 }, 409)
  await a.command('REQUEST_CARD', { targetId: 3 }, 409)
  await a.command('REQUEST_NAME', { text: 'Demo Test' }, 403, {
    origin: 'https://example.invalid',
  })
  let before = Number(
    sql(1, 'SELECT count(*) FROM "Users_Cards" WHERE "usersCards_userID"=4')
  )
  await a.login(5)
  let choices = await a.req('/api/demo/choices?kind=REVIEW_CARD')
  assert.ok(choices.data.id.some((x) => x.id === k))
  await a.command('REVIEW_CARD', { id: k, accept: true })
  assert.equal(
    Number(
      sql(1, 'SELECT count(*) FROM "Users_Cards" WHERE "usersCards_userID"=4')
    ),
    before + 1
  )
  await a.command('REVIEW_CARD', { id: k, accept: true }, 409)
  await b.login(5)
  await b.command('REVIEW_CARD', { id: k, accept: true }, 409)
  await a.login(4)
  for (let pending of sql(
    1,
    'SELECT "addressApplications_ID" FROM "Address_Applications" WHERE "addressApplications_userID"=4 AND "addressApplications_statusID"=9'
  )
    .split('\n')
    .filter(Boolean))
    await a.command('CANCEL_ADDRESS', { id: Number(pending) })
  let address = await a.command('REQUEST_ADDRESS', {
    communityId: 1,
    street: 'Demo Wiosenna',
    house: '7',
  })
  await a.login(5)
  await a.command('REVIEW_ADDRESS', { id: address, accept: true })
  assert.equal(
    sql(
      1,
      `SELECT count(*) FROM "Users_Address" WHERE "usersAddress_userID"=4 AND "usersAddress_street"='Demo Wiosenna'`
    ),
    '1'
  )
  // Cover the remaining resident commands and positive state transitions.
  await stop()
  await start()
  await a.login(4)
  const cancelledCard = await a.command('REQUEST_CARD', { targetId: 3 })
  await a.command('CANCEL_CARD', { id: cancelledCard })
  const newCard = Number(
    sql(
      1,
      'SELECT max("usersCards_ID") FROM "Users_Cards" WHERE "usersCards_userID"=4'
    )
  )
  const extraShelter = Number(
    sql(
      1,
      'SELECT min("dumpster_ID") FROM "Dumpster" WHERE "dumpster_communityID"=1 AND "dumpster_statusID"=27 AND "dumpster_ID"<>3'
    )
  )
  const cancelledShelter = await a.command('REQUEST_SHELTER', {
    id: newCard,
    targetId: extraShelter,
  })
  await a.command('CANCEL_SHELTER', { id: cancelledShelter })
  const shelter = await a.command('REQUEST_SHELTER', {
    id: newCard,
    targetId: extraShelter,
  })
  await a.login(5)
  await a.command('REVIEW_SHELTER', { id: shelter, accept: true })
  await a.login(4)
  await a.command('REMOVE_SHELTER', { id: newCard, targetId: extraShelter })
  await a.command('BLOCK_CARD', { id: newCard })
  assert.equal(
    sql(
      1,
      `SELECT "usersCards_statusID" FROM "Users_Cards" WHERE "usersCards_ID"=${newCard}`
    ),
    '5'
  )
  for (let pending of sql(
    1,
    'SELECT "personalDataApplications_ID" FROM "PersonalData_Applications" WHERE "personalDataApplications_userID"=4 AND "personalDataApplications_statusID"=9 AND "personalDataApplications_typeID"=21'
  )
    .split('\n')
    .filter(Boolean))
    await a.command('CANCEL_NAME', { id: Number(pending) })
  const cancelledName = await a.command('REQUEST_NAME', {
    text: 'Demo Anulowana',
  })
  await a.command('CANCEL_NAME', { id: cancelledName })
  const name = await a.command('REQUEST_NAME', { text: 'Demo Zatwierdzona' })
  await a.login(5)
  await a.command('REVIEW_NAME', { id: name, accept: true })
  assert.equal(
    sql(1, 'SELECT users_name FROM "Users" WHERE "users_ID"=4'),
    'Demo Zatwierdzona'
  )
  await a.login(4)
  let addressId = Number(
    sql(
      1,
      'SELECT "usersAddress_ID" FROM "Users_Address" WHERE "usersAddress_userID"=4 AND "usersAddress_street"=\'Demo Wiosenna\' AND "usersAddress_statusID"=24'
    )
  )
  const edited = await a.command('REQUEST_ADDRESS_EDIT', {
    id: addressId,
    street: 'Demo Letnia',
    house: '8',
  })
  await a.login(5)
  await a.command('REVIEW_ADDRESS', { id: edited, accept: true })
  assert.equal(
    sql(
      1,
      `SELECT "usersAddress_statusID" FROM "Users_Address" WHERE "usersAddress_ID"=${addressId}`
    ),
    '26'
  )
  addressId = Number(
    sql(
      1,
      'SELECT "usersAddress_ID" FROM "Users_Address" WHERE "usersAddress_userID"=4 AND "usersAddress_street"=\'Demo Letnia\' AND "usersAddress_statusID"=24'
    )
  )
  await a.login(4)
  const removed = await a.command('REQUEST_ADDRESS_DELETE', { id: addressId })
  await a.login(5)
  await a.command('REVIEW_ADDRESS', { id: removed, accept: true })
  assert.equal(
    sql(
      1,
      `SELECT "usersAddress_statusID" FROM "Users_Address" WHERE "usersAddress_ID"=${addressId}`
    ),
    '26'
  )
  await stop()
  await start()
  await a.login(5)
  let resident = await a.command('CREATE_RESIDENT', {
    communityId: 1,
    text: 'Demo Nowy',
  })
  const direct = await a.command('DIRECT_CARD', { id: resident, targetId: 3 })
  await a.command('DIRECT_CARD', { id: resident, targetId: 4 }, 409)
  await a.command('DIRECT_LINK', { id: direct, targetId: 1 })
  await a.command('DIRECT_LINK', { id: direct, targetId: 1 }, 409)
  await a.command('DIRECT_UNLINK', { id: direct, targetId: 1 })
  assert.equal(
    sql(
      1,
      `SELECT "usersCards_dumpstersIDs" FROM "Users_Cards" WHERE "usersCards_ID"=${direct}`
    ),
    '3'
  )
  const directAddress = await a.command('DIRECT_ADDRESS_ADD', {
    targetId: resident,
    communityId: 1,
    street: 'Demo Bezposrednia',
    house: '7',
  })
  await a.command(
    'DIRECT_ADDRESS_ADD',
    { targetId: resident, communityId: 2, street: 'Demo Obca', house: '7' },
    409
  )
  const changedAddress = await a.command('DIRECT_ADDRESS_EDIT', {
    id: directAddress,
    street: 'Demo Zmieniona',
    house: '8',
  })
  await a.command('DIRECT_ADDRESS_RETIRE', { id: changedAddress })
  assert.equal(
    sql(
      1,
      `SELECT "usersAddress_statusID" FROM "Users_Address" WHERE "usersAddress_ID"=${changedAddress}`
    ),
    '26'
  )
  await a.login(4)
  await a.command('UPDATE_CONTACT', { text: '000123456' })
  await a.command('UPDATE_CONTACT', { text: '123456789' }, 409)
  await a.command('DIRECT_CARD', { id: resident, targetId: 3 }, 409)
  await stop()
  await start()
  await a.login(6)
  let official = await a.command('CREATE_OFFICIAL', {
    communityId: 1,
    text: 'Demo Urzednik',
  })
  await a.command('EDIT_OFFICIAL', {
    id: official,
    text: 'Demo Zmieniony Urzednik',
  })
  await a.command('BLOCK_OFFICIAL', { id: official })
  await a.command('RESTORE_OFFICIAL', { id: official })
  await a.command('RESTORE_OFFICIAL', { id: official }, 409)
  await a.command('BLOCK_OFFICIAL', { id: official })
  await a.command('BLOCK_OFFICIAL', { id: 5 }, 409)
  await a.login(10)
  await a.command('RETURN_CARD', { id: 10 })
  await a.command('ADD_OCCUPANT', { targetId: resident })
  await a.login(7)
  for (let pending of sql(
    1,
    'SELECT "cardsBulkOrder_ID" FROM "CardsBulk_Order" WHERE "cardsBulkOrder_userID"=10 AND "cardsBulkOrder_statusID"=19'
  )
    .split('\n')
    .filter(Boolean))
    await a.command('REVIEW_ORDER', { id: Number(pending), accept: false })
  await a.login(10)
  let order = await a.command('ORDER_CARDS', { quantity: 3 })
  await a.command('ORDER_CARDS', { quantity: 3 }, 409)
  await a.login(7)
  await a.command('REVIEW_ORDER', { id: order, accept: true })
  let card = Number(
    sql(
      1,
      'SELECT max("usersCards_ID") FROM "Users_Cards" WHERE "usersCards_userID"=10'
    )
  )
  await a.login(10)
  await a.command('ADD_SHELTER', { id: card, targetId: 2 })
  await a.command('LEND_CARD', { id: card, targetId: resident })
  assert.equal(
    sql(
      1,
      `SELECT "usersCards_rentedToUserID" FROM "Users_Cards" WHERE "usersCards_ID"=${card}`
    ),
    String(resident)
  )
  await a.command('RETURN_CARD', { id: card })
  await a.command('ADD_SHELTER', { id: card, targetId: 1 }, 409)
  await a.command('REMOVE_OCCUPANT', { targetId: resident })
  await a.command('REMOVE_SHELTER', { id: card, targetId: 2 })
  await a.command('UPDATE_ORG_NAME', { text: 'Demo Spoldzielnia' })
  await stop()
  await start()
  await a.login(9)
  const orgAddress = await a.command('ORG_ADDRESS_ADD', {
    communityId: 1,
    street: 'Demo Firmowa',
    house: '9',
  })
  await a.command(
    'ORG_ADDRESS_ADD',
    { communityId: 2, street: 'Demo Poza', house: '9' },
    409
  )
  await b.login(10)
  await b.command(
    'ORG_ADDRESS_EDIT',
    { id: orgAddress, street: 'Demo Obca', house: '8' },
    409
  )
  const orgChanged = await a.command('ORG_ADDRESS_EDIT', {
    id: orgAddress,
    street: 'Demo Firmowa Nowa',
    house: '8',
  })
  await a.command('ORG_ADDRESS_RETIRE', { id: orgChanged })
  await a.command('ORG_ADDRESS_RETIRE', { id: 9 }, 409)
  await a.command('SET_BIN', { id: 111, accept: true })
  await a.command('SET_BIN', { id: 211, accept: true }, 409)
  await a.login(7)
  let d = await a.command('ADD_DUMPSTER', {
    communityId: 1,
    text: 'Demo Nowa Altana',
    street: 'Demo Rzeczna',
    house: '8',
  })
  await a.command('ADD_OWNER', { id: d, targetId: 9 })
  await a.login(9)
  await a.command('EDIT_SHELTER', { id: d, text: 'Demo Zmieniona Altana' })
  let contract = await a.command('ADD_CONTRACT', {
    id: d,
    from: '2027-01-01',
    to: '2027-12-31',
  })
  await a.command('EDIT_CONTRACT', {
    id: contract,
    from: '2027-02-01',
    to: '2027-12-31',
  })
  await a.command(
    'EDIT_CONTRACT',
    { id: contract, from: '2027-12-31', to: '2027-02-01' },
    409
  )
  const retiredRate = await a.command('SET_RATE', {
    id: contract,
    typeId: 11,
    value: 2.5,
  })
  await a.command('RETIRE_RATE', { id: retiredRate })
  await a.command('RETIRE_RATE', { id: retiredRate }, 409)
  await a.command('ARCHIVE_CONTRACT', { id: contract })
  assert.equal(
    sql(
      1,
      `SELECT "dumpsterContract_statusID" FROM "Dumpster_Contract" WHERE "dumpsterContract_ID"=${contract}`
    ),
    '16'
  )
  await stop()
  await start()
  await a.login(9)
  assert.equal(
    sql(1, `SELECT count(*) FROM "Users" WHERE "users_ID"=${resident}`),
    '1'
  )
  assert.equal(fp(2), initial)
  assert.equal((await a.req('/api/demo/release', {})).status, 200)
  assert.equal((await b.req('/api/demo/release', {})).status, 200)
  assert.equal(fp(1), initial)
  assert.equal(fp(2), initial)
  assert.deepEqual(
    [...successful].sort(),
    [...advertised].sort(),
    'Each advertised command must succeed at least once'
  )
  console.log(
    'PASS six-role business commands, true DB writes, wrong role/slot/scope, duplicate transition, restart and exact reset'
  )
}
main()
  .catch((e) => {
    console.error(e)
    console.error(logs)
    process.exitCode = 1
  })
  .finally(stop)
