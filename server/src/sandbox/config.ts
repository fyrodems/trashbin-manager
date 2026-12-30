/** Local POC and explicitly opted-in, isolated hosted release. Never use a master credential. */
export type SlotConfig = { id: number; runtime: string; control: string; reset: string; hosted?: boolean }
export type SandboxConfig = { origin: string; slots: SlotConfig[]; hosted?: boolean }

const directHost = (host: string) => host.replace('-pooler.', '.')
export function sandboxConfig(): SandboxConfig | null {
  const local = process.env.SANDBOX_POC === 'true'
  const hosted = process.env.SANDBOX_RELEASE === 'true'
  if (!local && !hosted) return null
  if (local && hosted || process.env.DEMO_MODE !== 'true') throw new Error('Invalid sandbox mode')
  const master = new URL(process.env.DATABASE_URL || '')
  const port = Number(process.env.PORT || 4000)
  const count = Number(process.env.SANDBOX_SLOTS || 2)
  if (!Number.isInteger(count) || count < 1 || count > 2) throw new Error('At most two slots')
  if (local && (process.env.NODE_ENV === 'production' || process.env.RENDER === 'true' || !['127.0.0.1','localhost'].includes(master.hostname) || master.pathname !== '/trashbin_demo')) throw new Error('Local disposable master required')
  let origin = `http://127.0.0.1:${port}`
  let host = master.hostname
  if (hosted) {
    if (process.env.NODE_ENV !== 'production' || process.env.RENDER !== 'true') throw new Error('Hosted release requires Render production')
    const publicUrl = new URL(process.env.SANDBOX_ORIGIN || '')
    if (publicUrl.protocol !== 'https:' || publicUrl.origin !== process.env.SANDBOX_ORIGIN || publicUrl.origin !== process.env.RENDER_EXTERNAL_URL) throw new Error('Invalid HTTPS release origin')
    origin = publicUrl.origin
    host = process.env.SANDBOX_NEON_HOST || ''
    if (!/^ep-[a-z0-9-]+(?:\.[a-z0-9-]+)*\.aws\.neon\.tech$/.test(host) || host.includes('-pooler.') || directHost(master.hostname) === host || decodeURIComponent(master.username) !== 'trashbin_demo_reader') throw new Error('Isolated Neon host and master reader required')
  }
  const kinds = ['runtime', 'control', 'reset'] as const
  const slots = Array.from({ length: count }, (_, n) => {
    const id = n + 1
    const slot = { id, hosted } as SlotConfig
    for (const kind of kinds) {
      const url = new URL(process.env[`SANDBOX_SLOT_${id}_${kind.toUpperCase()}_URL`] || '')
      if (!['postgresql:', 'postgres:'].includes(url.protocol) || url.hostname !== host ||
          (local ? url.port !== master.port || !!url.search : !!url.port && url.port !== '5432' || url.searchParams.get('sslmode') !== 'require' || [...url.searchParams.keys()].some(k=>!['sslmode','channel_binding'].includes(k))) ||
          url.pathname !== `/trashbin_sandbox_slot${id}` || decodeURIComponent(url.username) !== `trashbin_slot${id}_${kind}` ||
          !url.password || url.hash) throw new Error('Invalid isolated slot configuration')
      url.searchParams.set('connection_limit', '1')
      url.searchParams.set('connect_timeout','10')
      url.searchParams.set('pool_timeout', '3')
      url.searchParams.set('options', '-c statement_timeout=3000 -c lock_timeout=1000 -c idle_in_transaction_session_timeout=15000')
      slot[kind] = url.toString()
    }
    return slot
  })
  return { origin, slots, hosted }
}
