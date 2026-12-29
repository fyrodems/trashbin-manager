import { Suspense, type PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import { RouteLoading } from '@/components/ui/RouteLoading'

export function RouteContent({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <RouteLoading />
      </div>
    }>
      {children}
    </Suspense>
  )
}

// Do not render thrown errors, stack traces or request data.
export function RouteError() {
  return (
    <section style={{ padding: 32, textAlign: 'center' }} aria-label="Błąd widoku">
      <h2>Nie udało się otworzyć widoku.</h2>
      <p>Spróbuj ponownie lub wróć na stronę główną.</p>
      <button type="button" onClick={() => window.location.reload()}>Odśwież stronę</button>
      {' · '}
      <Link to="/">Strona główna</Link>
    </section>
  )
}
