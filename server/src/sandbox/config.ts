/** Experimental infrastructure only: deliberately impossible to enable on the
 * deployed service. A later reviewed release must replace this local-only gate. */
export type SlotConfig = { id: number; runtime: string; control: string; reset: string }
export type SandboxConfig = { origin: string; slots: SlotConfig[] }

export function sandboxConfig(): SandboxConfig | null {
  if (process.env.SANDBOX_POC !== 'true') return null
  if (process.env.DEMO_MODE !== 'true' || process.env.NODE_ENV === 'production' || process.env.RENDER === 'true') {
    throw new Error('Sandbox prototype is restricted to disposable local demo databases')
  }
  const master = new URL(process.env.DATABASE_URL || '')
  const port = Number(process.env.PORT || 4000)
  if (master.hostname !== '127.0.0.1' && master.hostname !== 'localhost') throw new Error('Local master required')
  if (master.pathname !== '/trashbin_demo') throw new Error('Disposable master name required')
  const count = Number(process.env.SANDBOX_SLOTS || 2)
  if (!Number.isInteger(count) || count < 1 || count > 2) throw new Error('Prototype supports at most two slots')
  const kinds = ['runtime', 'control', 'reset'] as const
  const slots = Array.from({ length: count }, (_, n) => {
    const id = n + 1
    const slot = { id } as SlotConfig
    for (const kind of kinds) {
      const url = new URL(process.env[`SANDBOX_SLOT_${id}_${kind.toUpperCase()}_URL`] || '')
      if (!['postgresql:', 'postgres:'].includes(url.protocol) || url.hostname !== master.hostname ||
          url.port !== master.port || url.pathname !== `/trashbin_sandbox_slot${id}` ||
          decodeURIComponent(url.username) !== `trashbin_slot${id}_${kind}` ||
          !url.password || url.search || url.hash) throw new Error('Invalid isolated slot configuration')
      url.searchParams.set('connection_limit', '1')
      url.searchParams.set('pool_timeout', '3')
      url.searchParams.set('options', '-c statement_timeout=3000 -c lock_timeout=1000 -c idle_in_transaction_session_timeout=15000')
      slot[kind] = url.toString()
    }
    return slot
  })
  return { origin: `http://127.0.0.1:${port}`, slots }
}
