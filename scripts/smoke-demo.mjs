import assert from 'node:assert/strict'
const base = process.env.SMOKE_URL || 'http://127.0.0.1:4000'
const request = (path, body, cookie) => fetch(base+path, {
  method: body === undefined ? 'GET' : 'POST',
  headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { Cookie: cookie } : {}) },
  ...(body === undefined ? {} : { body: JSON.stringify(body) })
})
const health = await request('/api/health')
assert.equal(health.status, 200)
assert.equal((await health.json()).demo, true)
assert.equal((await request('/api/demo/login', { role: 8 })).status, 400)
for (const role of [4,5,6,7,9,10]) {
  const login = await request('/api/demo/login', { role })
  assert.equal(login.status, 200, 'role '+role)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const query = await request('/graphql', { query: '{ user { info { get { userType basicInfo { users_name users_statusID } } } } }' }, cookie)
  const result = await query.json()
  assert.equal(result.errors, undefined, JSON.stringify(result.errors))
  assert.equal(result.data.user.info.get.userType, role)
  assert.equal((await request('/graphql', { query: 'mutation { __typename }' },cookie)).status,403)
  const out = await request('/api/auth/logout', {},cookie)
  assert.equal(out.status,200)
  console.log('PASS role', role)
}
assert.equal((await request('/graphql', { query: 'query Read { __typename } mutation Write { __typename }' })).status,403)
assert.equal((await request('/graphql', [{ query: 'mutation { __typename }' }])).status,400)
console.log('PASS demo guards')
