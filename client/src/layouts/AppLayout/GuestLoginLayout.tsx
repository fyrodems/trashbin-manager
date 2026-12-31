import { Link, Outlet } from 'react-router-dom'
import styles from './AppLayout.module.scss'

/** Guest shell has no Ant Design, session timer or authenticated navigation. */
export function GuestLoginLayout() {
  return <div className={styles.page} data-authenticated="false">
    <a className={styles.skip} href="#panel-content">Przejdź do treści</a>
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="Trashbin Manager – strona główna">

        <span>Trashbin Manager</span>
      </Link>
      <Link to="/">Strona główna</Link>
    </header>
    <main className={styles.main} id="panel-content" tabIndex={-1}><Outlet /></main>
  </div>
}
