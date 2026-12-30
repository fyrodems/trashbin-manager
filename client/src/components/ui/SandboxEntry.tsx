import { lazy, Suspense, useEffect, useState } from 'react'
const SandboxPanel = lazy(() =>
  import('./SandboxPanel').then((m) => ({ default: m.SandboxPanel }))
)
/** Do not load interactive controls or their dependencies in public browse mode. */
export function SandboxEntry({ loggedIn = false }: { loggedIn?: boolean }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let mounted = true
    fetch('/api/demo/status', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (
          mounted &&
          s &&
          (s.sandboxAvailable || s.hasSandboxSession || s.mode === 'sandbox')
        )
          setVisible(true)
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])
  return visible ? (
    <Suspense fallback={<p role="status">Ładowanie sandboxa…</p>}>
      <SandboxPanel loggedIn={loggedIn} />
    </Suspense>
  ) : null
}
