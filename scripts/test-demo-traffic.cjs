const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const { test } = require('node:test')
const { demoTrafficLimit } = require('../server/dist/src/api/demoTraffic.js')

function request(middleware, ip) {
  const res = Object.assign(new EventEmitter(), {
    headers: {}, statusCode: 200,
    set(key, val) { this.headers[key] = val; return this },
    status(code) { this.statusCode = code; return this },
    json() { return this },
  })
  let accepted = false
  middleware({ ip, socket: {} }, res, () => { accepted = true })
  return { res, accepted }
}
test('per-client budget, global budget and window reset', () => {
  let time = 0
  const limit = demoTrafficLimit(() => time, 2, 3, 10)
  const call = ip => { const r = request(limit, ip); r.res.emit('finish'); return r }
  assert.equal(call('a').accepted, true)
  assert.equal(call('a').accepted, true)
  assert.equal(call('a').res.statusCode, 429)
  assert.equal(call('b').accepted, true)
  const blocked = call('c')
  assert.equal(blocked.res.statusCode, 429)
  assert.equal(blocked.res.headers['Retry-After'], '60')
  time += 60_000
  assert.equal(call('a').accepted, true)
})
test('concurrency and duplicate release', () => {
  const limit = demoTrafficLimit(() => 0, 10, 10, 1)
  const a = request(limit, 'a')
  assert.equal(a.accepted, true)
  assert.equal(request(limit, 'b').res.statusCode, 429)
  a.res.emit('finish')
  a.res.emit('close')
  assert.equal(request(limit, 'b').accepted, true)
  assert.equal(request(limit, 'c').res.statusCode, 429)
})
test('bounded IP storage fails closed', () => {
  let time = 0
  const limit = demoTrafficLimit(() => time, 10, 10, 10, 1)
  request(limit, 'a').res.emit('finish')
  assert.equal(request(limit, 'b').res.statusCode, 429)
  time += 60_000
  assert.equal(request(limit, 'b').accepted, true)
})
