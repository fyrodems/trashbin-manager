import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/auth/authProvider'
import { demoRoles } from '@/routes/demoRoles'
import logo from '@/assets/BAL-logo.svg'
import styles from './Root.module.scss'

const repository = 'https://github.com/fyrodems/trashbin-manager'

export function Root() {
  const { loggedIn } = useAuth()
  if (loggedIn) return <Navigate to="/home" replace />

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <img src={logo} alt="BAL" width={56} height={21} />
          Trashbin Manager
        </Link>
        <nav aria-label="Strona produktu"><a href={repository}>GitHub</a></nav>
      </header>
      <main>
        <section className={styles.hero}>
          <div>
            <h1>Zarządzanie odpadami komunalnymi</h1>
            <p>Sprawdź, jak mieszkańcy, urzędy i organizacje korzystają z raportów odpadów, kart dostępu i wniosków.</p>
            <Link to="/login" className={styles.cta}>Wypróbuj demo</Link>
            <p className={styles.note}>Fikcyjne dane · tylko odczyt · bez rejestracji</p>
          </div>
          <figure className={styles.preview}>
            <img src="/preview/pulpit-mieszkanca.webp" alt="Pulpit mieszkańca z wykresami odpadów, kartami dostępu i nawigacją po lewej stronie" width={1280} height={800} />
            <figcaption>Pulpit mieszkańca w aplikacji demonstracyjnej</figcaption>
          </figure>
        </section>
        <section className={styles.section}>
          <h2>Sześć ról w demo</h2>
          <ul role="list" className={styles.roles}>
            {demoRoles.map(role => <li key={role.id}><h3>{role.name}</h3><p>{role.description}</p></li>)}
          </ul>
        </section>
        <section className={styles.section}>
          <h2>Technologie</h2>
          <p>React, TypeScript, Vite, Ant Design, Sass, Chart.js, Apollo GraphQL, Express, Prisma i PostgreSQL.</p>
          <a href={repository} className={styles.repository}>Kod źródłowy i dokumentacja na GitHubie</a>
        </section>
      </main>
    </div>
  )
}
