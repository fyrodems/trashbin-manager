import { Suspense, type PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import { Spin } from 'antd'

export function RouteContent({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={
      <div role="status" aria-label="Ładowanie widoku" style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" />
      </div>
    }>
      {children}
    </Suspense>
  )
}

// Do not render thrown errors, stack traces or request data.
export function RouteError() {
  return (
    <main style={{ padding: 32, textAlign: 'center' }}>
      <h2>Nie udało się otworzyć widoku.</h2>
      <p>Spróbuj ponownie lub wróć na stronę główną.</p>
      <button type="button" onClick={() => window.location.reload()}>Odśwież stronę</button>
      {' · '}
      <Link to="/">Strona główna</Link>
    </main>
  )
}
