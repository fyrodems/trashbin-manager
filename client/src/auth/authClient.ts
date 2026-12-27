/**
 * A successful cookie change is a document boundary, not an Apollo refetch.
 * Replacing the document discards its cache, observers and outstanding reads
 * together. resetStore() would instead refetch protected queries with the new
 * (or absent) cookie while the old role's views are still mounted.
 */
let transition: Promise<void> | null = null

function changeSession(path: string, destination: string, body?: object, idle = false) {
  if (transition) return transition
  transition = (async () => {
    const response = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    })
    if (!response.ok) throw new Error('Nie udało się zmienić sesji')
    if (idle) {
      try { sessionStorage.setItem('idle-logout', 'true') } catch { /* storage may be disabled */ }
    }
    window.location.replace(destination)
  })().catch(error => {
    // Failed cookie changes must be retryable; never claim logout succeeded.
    transition = null
    throw error
  })
  return transition
}

export const logout = (idle = false) => changeSession('/api/auth/logout', '/login', undefined, idle)
export const enterDemoRole = (role: number) => changeSession('/api/demo/login', '/home', { role })
