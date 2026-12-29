import { useEffect, useSyncExternalStore } from 'react'

type DemoMode = 'loading' | 'demo' | 'local' | 'error'
let mode: DemoMode = 'loading'
let pending: Promise<void> | undefined
const listeners = new Set<() => void>()
const publish = (next: DemoMode) => { mode = next; listeners.forEach(listener => listener()) }
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
const snapshot = () => mode

export function discoverDemo(): Promise<void> {
  if (pending) return pending
  if (mode === 'demo' || mode === 'local') return Promise.resolve()
  publish('loading')
  pending = (async () => {
    try {
      const response = await fetch('/api/demo', { cache: 'no-store', credentials: 'same-origin' })
      if (!response.ok) throw new Error('Demo discovery failed')
      const value: unknown = await response.json()
      if (!value || typeof value !== 'object' || !('enabled' in value) || typeof value.enabled !== 'boolean') throw new Error('Invalid demo configuration')
      publish(value.enabled ? 'demo' : 'local')
    } catch { publish('error') }
    finally { pending = undefined }
  })()
  return pending
}

export const writesAllowed = () => mode === 'local'
export function useDemoMode() {
  const state = useSyncExternalStore(subscribe, snapshot)
  // A prefetch can fail between render and the effect. Do not retry an already
  // failed discovery automatically; only the explicit retry button may do that.
  useEffect(() => { if (state === 'loading' && snapshot() === 'loading') void discoverDemo() }, [state])
  return state
}
