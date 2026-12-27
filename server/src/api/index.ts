import 'dotenv/config'
import { server } from './server'
import { createApp } from './app'
import { assertReadOnlyDatabase } from './demoDatabase'
import { assertDemoIdentities } from './demoIdentity'

async function start() {
  const demo = process.env.DEMO_MODE === 'true'
  if (process.env.NODE_ENV === 'production' && !demo) {
    throw new Error('Public deployment is supported only in isolated DEMO_MODE pending a full authorization audit.')
  }
  if (demo) {
    await assertReadOnlyDatabase()
    await assertDemoIdentities()
  }
  await server.start()
  createApp(demo).listen(Number(process.env.PORT || 4000), demo ? '0.0.0.0' : '127.0.0.1', () =>
    console.log('Trashbin Manager listening'))
}

start().catch(() => {
  console.error('Trashbin Manager startup failed; check demo database permissions, fixtures and configuration.')
  process.exit(1)
})
