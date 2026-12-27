import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'

const base = new URL(process.env.SMOKE_URL || 'https://trashbin-manager-demo-elss.onrender.com')
const expected = process.env.EXPECTED_RELEASE_SHA
if (expected) assert.match(expected, /^[a-f0-9]{40}$/, 'Expected SHA must be a full Git commit')
const deadline = Date.now() + 180_000
let attempts = 0
let reason = 'no response'
while (Date.now() < deadline) {
  attempts++
  const started = Date.now()
  try {
    const response = await fetch(new URL('/api/health', base), {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45_000),
    })
    const sha = response.headers.get('x-release-commit')
    const body = await response.json().catch(() => null)
    if (response.ok && body?.ok === true && body?.demo === true &&
        (!expected || sha === expected)) {
      console.log(JSON.stringify({ event: 'hosted_health_pass', attempts,
        durationMs: Date.now() - started, release: /^[a-f0-9]{40}$/.test(sha || '') ? sha : null }))
      process.exit(0)
    }
    reason = response.ok && body?.ok === true && body?.demo === true
      ? 'release SHA mismatch or missing' : 'demo health not ready: HTTP ' + response.status
  } catch { reason = 'health request timed out or failed' }
  console.log(JSON.stringify({ event: 'hosted_health_retry', attempts, reason }))
  await sleep(5000)
}
throw new Error('Demo health did not recover within cold-start grace: ' + reason)
