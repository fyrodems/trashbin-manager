import 'dotenv/config'
import masterPrisma from '../db'
import { server } from './server'
import { createApp } from './app'
import { assertReadOnlyDatabase } from './demoDatabase'
import { assertDemoIdentities } from './demoIdentity'
import { sandboxConfig } from '../sandbox/config'
import { SandboxPool } from '../sandbox/pool'

async function start() {
  const demo = process.env.DEMO_MODE === 'true'
  if (process.env.NODE_ENV === 'production' && !demo) {
    throw new Error('Public deployment is supported only in isolated DEMO_MODE pending a full authorization audit.')
  }
  if (demo) {
    await assertReadOnlyDatabase()
    await assertDemoIdentities(masterPrisma)
  }
  const config = sandboxConfig()
  const pool = config ? new SandboxPool(config.slots) : null
  if (pool) await pool.initialize()
  await server.start()
  createApp(demo, config && pool ? { pool, config } : undefined).listen(Number(process.env.PORT || 4000), demo && (!pool || config?.hosted) ? '0.0.0.0' : '127.0.0.1', () =>
    console.log('Trashbin Manager listening'))
}

start().catch(() => {
  console.error('Trashbin Manager startup failed; check demo database permissions, fixtures and configuration.')
  process.exit(1)
})
