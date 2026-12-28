import assert from 'node:assert/strict'

const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4000')
const roles = [4, 5, 6, 7, 9, 10]
const request = (path, body, cookie, method = body === undefined ? 'GET' : 'POST') =>
  fetch(new URL(path, base), {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30000),
  })

const currentUserQuery = '{ user { info { get { userType basicInfo { users_ID users_name users_statusID users_PINnumber } } } } }'
const authCookies = (response) => response.headers.getSetCookie()
const graphql = async (query, cookie, variables) => {
  const response = await request('/graphql', { query, ...(variables === undefined ? {} : { variables }) }, cookie)
  assert.equal(response.status, 200, query)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  return response.json()
}
const read = async (query, cookie, variables) => {
  const result = await graphql(query, cookie, variables)
  assert.equal(result.errors, undefined, JSON.stringify(result.errors))
  assert.ok(result.data, query)
  return result.data
}
const denied = async (query, cookie, description, variables) => {
  const result = await graphql(query, cookie, variables)
  assert.ok(result.errors?.length, description)
  return result
}
const expectClientError = async (path, body, cookie, method) => {
  const response = await request(path, body, cookie, method)
  assert.ok(response.status >= 400 && response.status < 500, `${path}: ${response.status}`)
}

const health = await request('/api/health')
assert.equal(health.status, 200)
assert.deepEqual(await health.json(), { ok: true, demo: true })
if (process.env.EXPECTED_RELEASE_SHA) {
  assert.match(process.env.EXPECTED_RELEASE_SHA, /^[a-f0-9]{40}$/)
  assert.equal(health.headers.get('x-release-commit'), process.env.EXPECTED_RELEASE_SHA)
}
assert.equal(health.headers.get('cache-control'), 'no-store')
assert.equal(health.headers.get('x-content-type-options'), 'nosniff')
assert.equal(health.headers.get('referrer-policy'), 'same-origin')
assert.equal(health.headers.get('x-frame-options'), 'DENY')
assert.match(health.headers.get('content-security-policy'), /frame-ancestors 'none'/)
assert.equal(health.headers.get('x-powered-by'), null)
const demo = await request('/api/demo')
assert.equal(demo.status, 200)
assert.equal((await demo.json()).enabled, true)
const missingApi = await request('/api/not-a-route')
assert.equal(missingApi.status, 404)
assert.equal(missingApi.headers.get('cache-control'), 'no-store')
assert.match(missingApi.headers.get('content-type'), /application\/json/)
const invalidJson = await fetch(new URL('/graphql', base), {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: '{"query": broken',
})
assert.equal(invalidJson.status, 400)
assert.equal(invalidJson.headers.get('cache-control'), 'no-store')
assert.deepEqual(await invalidJson.json(), { errors: [{ message: 'Invalid JSON body' }] })

for (const body of [{ role: 8 }, { role: '4' }, { role: -1 }, { role: null }, {}]) {
  assert.equal((await request('/api/demo/login', body)).status, 400, JSON.stringify(body))
}
assert.equal((await request('/api/auth/renew')).status, 403)

const protectedNamespaces = {
  admin: [7],
  official: [5, 6],
  company: [9, 10],
}
for (const token of [undefined, 'access_token=invalid.token.signature']) {
  const result = await denied(currentUserQuery, token, 'current user without a valid token')
  assert.equal(result.data?.user?.info?.get ?? null, null)
  for (const namespace of Object.keys(protectedNamespaces)) {
    const result = await denied(`{ ${namespace} { __typename } }`, token, `anonymous ${namespace}`)
    assert.equal(result.data?.[namespace] ?? null, null)
  }
}

let portfolio = false
const sorted = rows => [...rows].sort((a,b) => a-b)
for (const role of roles) {
  const login = await request('/api/demo/login', { role })
  assert.equal(login.status, 200, 'login role ' + role)
  assert.deepEqual(await login.json(), { ok: true })
  assert.equal(login.headers.get('cache-control'), 'no-store')
  const access = authCookies(login).find(cookie => cookie.startsWith('access_token='))
  assert.ok(access, 'access cookie')
  assert.match(access, /;\s*HttpOnly(?:;|$)/i)
  assert.match(access, /;\s*SameSite=Strict(?:;|$)/i)
  assert.match(access, /;\s*Path=\/(?:;|$)/i)
  if (base.protocol === 'https:' || process.env.SMOKE_EXPECT_SECURE_COOKIES === '1') {
    assert.match(access, /;\s*Secure(?:;|$)/i)
  }
  assert.ok(!authCookies(login).some(cookie => cookie.startsWith('refresh_token=')), 'no refresh token in demo')
  const cookie = access.split(';')[0]

  // Authenticated identity and resource ownership must be consistent.
  const currentUser = (await read(currentUserQuery, cookie)).user.info.get
  assert.equal(currentUser.userType, role)
  assert.equal(currentUser.basicInfo.users_ID, role)
  assert.equal(currentUser.basicInfo.users_statusID, 1)
  assert.equal(currentUser.basicInfo.users_PINnumber, null)
  assert.match(currentUser.basicInfo.users_name, /^Demo – /)

  const accessible = (await read('{ common { dumpsters { get(props: { communities: [1, 2] }) { dumpster_ID dumpster_communityID } } } }', cookie)).common.dumpsters.get
  if (role === 4) {
    portfolio = accessible.length > 3
    if (process.env.SMOKE_EXPECT_PORTFOLIO === '1') assert.ok(portfolio, 'portfolio seed required')
  }
  assert.deepEqual(sorted(accessible.map(d => d.dumpster_ID)), portfolio ? [1,2,3,13001,13002,13003,13004,13005,13006,13007,13008] : [1,2,3], 'only shelters in the active community')
  assert.ok(accessible.every(d => d.dumpster_communityID === 1))

  const cards = (await read('{ user { card { get { usersCards_userID usersCards_number usersCards_numberPIN } } } }', cookie)).user.card.get
  assert.equal(cards.length, [4, 9, 10].includes(role) ? (role === 10 && portfolio ? 6 : role === 4 && portfolio ? 2 : 1) : 0)
  assert.ok(cards.every(card => card.usersCards_userID === role))
  if (cards.length) {
    assert.ok(cards.some(card => card.usersCards_number === `DEMO-${role}`))
    assert.ok(cards.every(card => card.usersCards_numberPIN === null))
  }

  const otherOwner = role === 9 ? 10 : 9
  await denied(`{ common { dumpsters { get(props: { communities: [1, 2], ownerID: ${otherOwner} }) { dumpster_ID } } } }`, cookie, 'cannot impersonate another shelter owner')

  const contracts = (await read('{ user { contract { get { userContracts { usersContract_userID usersContract_number rates { paper } } housingAssociationContracts { dumpsterContract_dumpsterID dumpsterContract_number rates { paper } } } } } }', cookie)).user.contract.get
  if (role === 4) {
    const linkedCards = (await read('{ user { card { cardsAndDumpsters { usersCards_ID dumpsters { dumpster_name } } } } }', cookie)).user.card.cardsAndDumpsters
    assert.deepEqual(sorted(linkedCards.map(card => card.usersCards_ID)), portfolio ? [4,20125] : [4])
    assert.deepEqual(linkedCards.find(card => card.usersCards_ID === 4).dumpsters.map(d => d.dumpster_name).sort(), ['Altana Leśna', 'Altana Parkowa'])
    assert.deepEqual(contracts.userContracts, [{ usersContract_userID: 4, usersContract_number: 'DEMO-MIESZKANIEC-1', rates: { paper: 0.5 } }])
    assert.deepEqual(contracts.housingAssociationContracts, [{ dumpsterContract_dumpsterID: 2, dumpsterContract_number: 'DEMO-SPOLDZIELNIA-1', rates: { paper: 0.25 } }])
    const report = (await read('{ user { garbage { get { result(props: { garbage_startDate: "2000-01-01", garbage_endDate: "2100-01-01" }) { lineChart { garbage_sum garbage_typeID } pieChart { total } } } } } }', cookie)).user.garbage.get.result
    assert.ok(report.pieChart.total > 0)
    assert.ok(report.lineChart.some(entry => entry.garbage_sum % 1 !== 0), 'fractional waste weights remain readable')
    assert.ok(Math.abs(report.pieChart.total - report.lineChart.reduce((sum, row) => sum + row.garbage_sum, 0)) < 1e-8, 'all report weights agree')
    await denied('{ user { garbage { get { result(props: { garbage_startDate: "bad", garbage_endDate: "2100-01-01" }) { pieChart { total } } } } } }', cookie, 'invalid report date')
  } else {
    assert.deepEqual(contracts.userContracts, [], 'cannot read another user contract')
    assert.deepEqual(contracts.housingAssociationContracts, [], 'cannot read contracts for cards rented to another user')
  }

  // Root namespace authorization must hold for every role, not just anonymous traffic.
  for (const [namespace, allowed] of Object.entries(protectedNamespaces)) {
    const query = `{ ${namespace} { __typename } }`
    if (allowed.includes(role)) {
      assert.ok((await read(query, cookie))[namespace]?.__typename)
    } else {
      const result = await denied(query, cookie, `role ${role} must not enter ${namespace}`)
      assert.equal(result.data?.[namespace] ?? null, null)
    }
  }

  const occupantLookup = '{ common { user { get(props: { users_ID: 4 }) { basicInfo { users_ID } } } } }'
  if (role === 10) {
    const linked = (await read(occupantLookup, cookie)).common.user.get
    assert.equal(linked.basicInfo.users_ID, 4)
    await denied('{ common { user { get(props: { users_ID: 5 }) { basicInfo { users_ID } } } } }', cookie, 'cannot look up an unrelated user')
  } else {
    await denied(occupantLookup, cookie, 'only a linked housing association may use the common occupant lookup')
  }

  if ([5, 6].includes(role)) {
    const page = props => `{ official { users { get { result(props: { ${props} }) { users_ID } } } } }`
    const firstPage = await read(page('limit: 1, offset: 0'), cookie)
    assert.deepEqual(firstPage.official.users.get.result, [{ users_ID: 4 }])
    const nextPage = await read(page('limit: 1, offset: 1'), cookie)
    assert.deepEqual(nextPage.official.users.get.result, portfolio ? [{ users_ID: 10001 }] : [])
    if (portfolio) {
      const all = (await read(page('limit: 100'), cookie)).official.users.get.result
      assert.deepEqual(all.map(u => u.users_ID), [4, ...Array.from({ length: 25 }, (_,i) => 10001+i*5)])
      await denied('{ official { user { get { result(props: { users_ID: 10002 }) { basicInfo { users_ID } } } } } }', cookie, 'other community resident must stay hidden')
    }
    await denied(page('limit: 101'), cookie, 'excessive page size')
    await denied(page('offset: -1'), cookie, 'negative page offset')
    await denied(page('offset: 10001'), cookie, 'excessive page offset')
    const dumpsters = (await read('{ official { dumpsters { get { dumpster_ID } } } }', cookie)).official.dumpsters.get
    assert.deepEqual(sorted(dumpsters.map(d => d.dumpster_ID)), portfolio ? [3,13005,13006,13007,13008] : [3], 'only municipal demo shelters')
    const bin = id => `{ official { bins { get(props: { dumpsterBin_ID: ${id} }) { dumpsterBin_ID dumpsterBin_dumpsterID } } } }`
    assert.deepEqual((await read(bin(311), cookie)).official.bins.get, { dumpsterBin_ID: 311, dumpsterBin_dumpsterID: 3 })
    assert.equal((await read(bin(411), cookie)).official.bins.get, null, 'official cannot look up a bin in another community')
    const selected = id => `{ official { user { get { result(props: { users_ID: ${id} }) { basicInfo { users_ID users_PINnumber } cards { usersCards_ID usersCards_numberPIN } addressInfo { usersAddress_communityID } } } } } }`
    const resident = (await read(selected(4), cookie)).official.user.get.result
    assert.deepEqual(resident.basicInfo, { users_ID: 4, users_PINnumber: null })
    assert.deepEqual(resident.cards.sort((a,b)=>a.usersCards_ID-b.usersCards_ID), portfolio ? [{usersCards_ID:4,usersCards_numberPIN:null},{usersCards_ID:20125,usersCards_numberPIN:null}] : [{ usersCards_ID: 4, usersCards_numberPIN: null }])
    assert.ok(resident.addressInfo.length && resident.addressInfo.every(address => address.usersAddress_communityID === 1))
    await denied(selected(9), cookie, 'resident lookup must reject a company identity')
    const addressPage = props => `{ official { user { get { result(props: { users_ID: 4, ${props} }) { addressInfo { usersAddress_ID } } } } } }`
    assert.deepEqual((await read(addressPage('addressLimit: 1, addressOffset: 0'), cookie)).official.user.get.result.addressInfo, [{ usersAddress_ID: 4 }])
    assert.deepEqual((await read(addressPage('addressLimit: 1, addressOffset: 1'), cookie)).official.user.get.result.addressInfo, [])
    await denied(addressPage('addressLimit: 101'), cookie, 'excessive nested page size')
    if (role === 5) {
      // Below the syntactic alias/field limits, but exceeds 64 Prisma calls.
      const fanout = '{ official { user { get { ' + Array.from({ length: 10 }, (_, i) =>
        `q${i}: result(props: { users_ID: 4 }) { basicInfo { users_ID } }`).join(' ') + ' } } } }'
      const result = await denied(fanout, cookie, 'logical DB budget must reject resolver fanout')
      assert.ok(result.errors.some(error => /database query budget exceeded/.test(error.message)))
    }
    const officialsQuery = '{ official { officials { get { users_ID } } } }'
    if (role === 5) await denied(officialsQuery, cookie, 'ordinary official cannot list officials')
    else {
      const officials = (await read(officialsQuery, cookie)).official.officials.get
      assert.ok(officials.some(official => official.users_ID === 5))
    }
  }

  if (role === 7) {
    const orders = (await read('{ admin { cardsOrders { get { cardsBulkOrder_ID cardsBulkOrder_userID cardsBulkOrder_numOfCards } } } }', cookie)).admin.cardsOrders.get
    assert.deepEqual(sorted(orders.map(order => order.cardsBulkOrder_ID)), portfolio ? [1,...Array.from({length:8},(_,i)=>26003+i*3)] : [1])
    const original = orders.find(order => order.cardsBulkOrder_ID === 1)
    assert.equal(original.cardsBulkOrder_userID, 9)
    assert.equal(original.cardsBulkOrder_numOfCards, 12)
  }

  if ([9, 10].includes(role)) {
    const expectedDumpster = role === 9 ? 1 : 2
    const owned = (await read('{ company { dumpsters { get { dumpster_ID } } } }', cookie)).company.dumpsters.get
    const expectedOwned = portfolio ? (role === 9 ? [1,13001,13003] : [2,13002,13004]) : [expectedDumpster]
    assert.deepEqual(sorted(owned.map(d => d.dumpster_ID)), expectedOwned, 'company sees only owned shelters')
    const orders = (await read('{ company { cards { get { cardsBulkOrder_userID } } } }', cookie)).company.cards.get
    assert.equal(orders.length, portfolio ? (role === 9 ? 4 : 3) : (role === 9 ? 1 : 0))
    assert.ok(orders.every(order => order.cardsBulkOrder_userID === role))

    const garbageQuery = 'query Garbage($props: CompanyGarbageGetQueryProps!) { company { garbage { get(props: $props) { dumpsterID garbage { paper glass plastic bio mixed } } } } }'
    const props = { company_ID: role, garbage_dateFrom: '2000-01-01', garbage_dateTo: '2100-01-01' }
    const garbage = (await read(garbageQuery, cookie, { props })).company.garbage.get
    assert.deepEqual(sorted(garbage.map(d => d.dumpsterID)), expectedOwned)
    assert.ok(Object.values(garbage[0].garbage).some(weight => weight > 0), 'demo report has data')
    await denied(garbageQuery, cookie, 'cannot read another company garbage', { props: { ...props, company_ID: role === 9 ? 10 : 9 } })
    await denied(garbageQuery, cookie, 'invalid company date range', { props: { ...props, garbage_dateFrom: '2100-01-01', garbage_dateTo: '2000-01-01' } })

    const occupantsQuery = '{ company { occupants { get { users_ID } } } }'
    if (role === 9) await denied(occupantsQuery, cookie, 'company is not a housing association')
    else {
      const occupants = (await read(occupantsQuery, cookie)).company.occupants.get
      assert.deepEqual(sorted(occupants.map(occupant => occupant.users_ID)), portfolio ? [4,...Array.from({length:10},(_,i)=>10001+i*5)] : [4])
      await denied('{ company { occupants { get(props: { company_ID: 9 }) { users_ID } } } }', cookie, 'cannot list another association')
    }
  }

  // Representative valid write workflows, including foreign resource IDs.
  // The HTTP demo gate must block every role before any resolver runs.
  for (const query of [
    'mutation { user { cards { delete(props: { usersCards_ID: 9 }) { description } } } }',
    'mutation { official { users { delete(props: { user_ID: 9 }) { description } } } }',
    'mutation { admin { dumpsters { delete(props: { dumpster_ID: 1 }) { description } } } }',
    'mutation { company { occupants { add(props: { company_ID: 9, occupant_ID: 4 }) { description } } } }',
  ]) {
    assert.equal((await request('/graphql', { query }, cookie)).status, 403)
  }
  // Reject all writes before forwarding to GraphQL resolvers.
  assert.equal((await request('/graphql', { query: 'mutation { __typename }' }, cookie)).status, 403)
  const logout = await request('/api/auth/logout', {}, cookie)
  assert.equal(logout.status, 200)
  assert.ok(authCookies(logout).some(value => /^access_token=;/.test(value) && /expires=/i.test(value)), 'logout clears the access cookie')
  console.log('PASS role', role)
}

assert.equal((await request('/graphql', { query: 'query Read { __typename } mutation Write { __typename }' })).status, 403)
assert.equal((await request('/graphql', { query: 'query Read { __typename } mutation Write { __typename }', operationName: 'Write' })).status, 403)
assert.equal((await request('/graphql', { query: 'query Read { __typename } query Second { __typename }' })).status, 403)
const fragmentRead = await request('/graphql', { query: 'query Read { ...RootType } fragment RootType on Query { __typename }', operationName: 'Read' })
assert.equal(fragmentRead.status, 200)
assert.deepEqual(await fragmentRead.json(), { data: { __typename: 'Query' } })
for (const malformed of [[{ query: '{ __typename }' }], {}, { query: null }, { query: 'invalid graphql' }, { extensions: { persistedQuery: { version: 1, sha256Hash: 'invalid' } } }]) {
  await expectClientError('/graphql', malformed)
}
await expectClientError('/graphql?query=%7B__typename%7D')
await expectClientError('/graphql', { query: 'query Read { __typename }', operationName: 'Wrong' })
await expectClientError('/graphql', { query: '{ __typename }', extensions: { persistedQuery: { version: 1, sha256Hash: 'invalid' } } })
await expectClientError('/graphql', { query: 'query Recursive { ...Loop } fragment Loop on Query { ...Loop }' })
await expectClientError('/graphql', { query: '{ ' + Array.from({ length: 21 }, (_, i) => `f${i}: __typename`).join(' ') + ' }' })
await expectClientError('/graphql', { query: '{ ' + Array.from({ length: 501 }, (_, i) => `f${i}: __typename`).join(' ') + ' }' })
console.log('PASS demo guards and cross-role isolation')
