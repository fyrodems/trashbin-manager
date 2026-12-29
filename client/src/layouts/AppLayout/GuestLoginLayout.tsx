import { Link, Outlet } from 'react-router-dom'
import logo from '@/assets/BAL-logo.svg'
import styles from './AppLayout.module.scss'

/** Guest shell has no Ant Design, session timer or authenticated navigation. */
export function GuestLoginLayout() {
  return <div className={styles.page} data-authenticated="false">
    <a className={styles.skip} href="#panel-content">Przejdź do treści</a>
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="Trashbin Manager – strona główna">
        <img src={logo} alt="BAL" width={56} height={21} />
        <span>Trashbin Manager</span>
      </Link>
      <Link to="/">Strona główna</Link>
    </header>
    <main className={styles.main} id="panel-content" tabIndex={-1}><Outlet /></main>
  </div>
}
