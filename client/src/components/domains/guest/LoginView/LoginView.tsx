import { lazy, Suspense, useState } from 'react'
import { useDemoMode, discoverDemo } from '@/auth/demoMode'
import { enterDemoRole } from '@/auth/authClient'
import { useAuth } from '@/auth/authProvider'
import { SandboxEntry } from '@/components/ui/SandboxEntry'
import { ReadOnlyNotice } from '@/components/ui/ReadOnlyNotice'
import { demoRoles } from '@/routes/demoRoles'
import styles from './LoginView.module.scss'

const LocalLoginView = lazy(() => import('./LocalLoginView').then(m => ({ default: m.LocalLoginView })))

export function LoginView() {
  const demo = useDemoMode()
  const { idleLoggedOut, setIdleLoggedOut } = useAuth()
  const [demoRole, setDemoRole] = useState<number | null>(null)
  const [demoError, setDemoError] = useState(false)
  const enterDemo = async (role: number) => {
    setDemoError(false)
    setDemoRole(role)
    try { await enterDemoRole(role) } catch { setDemoError(true); setDemoRole(null) }
  }
  return <>
    {idleLoggedOut && <div role="alert" className={styles.idleNotice}>Twoja sesja wygasła z powodu braku aktywności. Zaloguj się ponownie. <button type="button" onClick={() => setIdleLoggedOut(false)}>Zamknij</button></div>}
    {demo === 'local' ? <Suspense fallback={<p role="status">Ładowanie…</p>}><LocalLoginView /></Suspense> :
      <div className={styles.demoWrapper}>
        {demo === 'loading' ? <p role="status">Ładowanie…</p> : demo === 'error' ? <div role="alert"><p>Nie udało się pobrać konfiguracji demo.</p><button type="button" className={styles.retry} onClick={() => void discoverDemo()}>Ponów</button></div> : (
            <section>
              <h1>Wypróbuj Trashbin Manager</h1>
              <p>Wybierz rolę. Bez konta i hasła.</p>
              <ReadOnlyNotice /><SandboxEntry />
              {demoError && <p role="alert">Nie udało się otworzyć panelu. Wybierz rolę ponownie.</p>}
              {demoRole !== null && <p role="status">Otwieranie panelu…</p>}
              <ul role="list" className={styles.roleGrid}>
                {demoRoles.map(({ id, name, description }) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-label={name}
                      aria-describedby={`role-description-${id}`}
                      disabled={demoRole !== null}
                      onClick={() => void enterDemo(id)}
                    >
                      <strong>{name}</strong>
                      <span id={`role-description-${id}`}>{description}</span>
                      <span className={styles.openRole} aria-hidden="true">
                        {demoRole === id ? 'Otwieranie…' : 'Otwórz panel'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
        )}
      </div>}
  </>
}
