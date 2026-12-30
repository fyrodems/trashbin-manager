import { useEffect, useSyncExternalStore } from 'react'
import { useDemoMode } from './demoMode'

type Status = {
  mode: string
  capabilities: string[]
  expiresAt?: string
  idleExpiresAt?: string
}
let status: Status | null = null
let discovery: Promise<void> | null = null
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const snapshot = () => status
function discover() {
  if (discovery) return discovery
  discovery = (async () => {
    try {
      const res = await fetch('/api/demo/status', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const value = res.ok ? await res.json() : null
      status =
        value?.mode === 'sandbox' && Array.isArray(value.capabilities)
          ? value
          : null
    } catch {
      status = null
    }
    listeners.forEach((fn) => fn())
  })()
  return discovery
}
// Document navigation on every auth/lease transition invalidates this per-document cache.
// This only gates UI; each request is authorized and fenced again on the server.
export function useSandboxStatus() {
  const mode = useDemoMode()
  const current = useSyncExternalStore(subscribe, snapshot)
  useEffect(() => {
    if (mode === 'demo') void discover()
  }, [mode])
  return mode === 'demo' &&
    current?.mode === 'sandbox' &&
    Date.parse(current.expiresAt ?? '') > Date.now() &&
    Date.parse(current.idleExpiresAt ?? '') > Date.now()
    ? current
    : null
}
export function useSandboxCapability(kind: string) {
  return useSandboxStatus()?.capabilities.includes(kind) ?? false
}
const commandDocument =
  'mutation SandboxCommand($input: SandboxCommandInput!) { sandboxCommand(input: $input) { id } }'
export async function sandboxCommand(
  kind: string,
  fields: Record<string, unknown>
) {
  const res = await fetch('/api/demo/command', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: commandDocument,
      operationName: 'SandboxCommand',
      variables: { input: { kind, ...fields } },
    }),
  })
  const value = await res.json()
  if (!res.ok || !Number.isInteger(value?.data?.sandboxCommand?.id))
    throw Error(
      'Nie udało się zapisać. Sprawdź dane, uprawnienia lub ważność sesji.'
    )
  discovery = null
  void discover()
  return value.data.sandboxCommand.id as number
}
export async function sandboxChoices(
  kind: string,
  field: string
): Promise<Array<{ value: number; label: string }>> {
  const res = await fetch(
    '/api/demo/choices?kind=' + encodeURIComponent(kind),
    { credentials: 'same-origin', cache: 'no-store' }
  )
  if (!res.ok) throw Error('Nie udało się pobrać danych.')
  const value = await res.json()
  if (!Array.isArray(value[field])) throw Error('Nie udało się pobrać danych.')
  return value[field].map((x: { id: number; label: string }) => ({
    value: x.id,
    label: x.label,
  }))
}
