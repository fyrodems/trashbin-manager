import { Link, Outlet, useLocation } from 'react-router-dom'
import { ConfigProvider, App } from 'antd'
import { appTheme } from '@/styles/theme'
import { CompactEmptyState } from '@/components/ui/CompactEmptyState'
import { SandboxEntry } from '@/components/ui/SandboxEntry'
import { ReadOnlyNotice } from '@/components/ui/ReadOnlyNotice'
import { PageHeader } from '@/components/ui/PageHeader'
import styles from './AppLayout.module.scss'
import { AuthenticatedAppMenu } from '@/components/domains/common/AuthenticatedAppMenu'
import logo from '@/assets/BAL-logo.svg'
import { useAuth } from '@/auth/authProvider'
import { titleForPath } from '@/routes/navigation'
import { SessionTimer } from '@/components/domains/common/SessionTimer/SessionTimer'
import { demoRoles } from '@/routes/demoRoles'

const customizeRenderEmpty = () => <CompactEmptyState />

export function AppLayout() {
  const { pathname } = useLocation()
  const { user, loggedIn } = useAuth()
  const demo = user?.basicInfo?.users_login.endsWith('@demo.invalid') ?? false
  const role = demoRoles.find(item => item.id === user?.userType)
  const title = titleForPath(pathname, user?.userType)

  return (
    <ConfigProvider renderEmpty={customizeRenderEmpty} theme={appTheme}>
      <App>
        <div className={styles.page} data-authenticated={loggedIn}>
          <a className={styles.skip} href="#panel-content">Przejdź do treści</a>
          <header className={styles.header}>
            <Link to={loggedIn ? '/home' : '/'} className={styles.brand} aria-label={loggedIn ? 'Trashbin Manager – pulpit' : 'Trashbin Manager – strona główna'}>
              <img src={logo} alt="BAL" width={56} height={21} />
              <span>Trashbin Manager</span>
            </Link>
            {user && loggedIn ? (
              <>
                <div className={styles.navigationDetails}>
                  <strong>{user.basicInfo.users_name}</strong>
                  {role && !demo && <span>{role.name}</span>}
                </div>
                <AuthenticatedAppMenu demo={demo} />
              </>
            ) : <Link to="/">Strona główna</Link>}
          </header>
          <SessionTimer />
          <main className={styles.main} id="panel-content" tabIndex={-1}>
            {demo && <><ReadOnlyNotice /><SandboxEntry loggedIn={loggedIn} /></>}
            {user && title && <PageHeader title={title} />}
            <Outlet />
          </main>
        </div>
      </App>
    </ConfigProvider>
  )
}
