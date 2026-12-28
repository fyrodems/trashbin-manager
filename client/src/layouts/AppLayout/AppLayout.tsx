/* eslint-disable unicorn/prefer-logical-operator-over-ternary */
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ConfigProvider, App } from 'antd'
import { appTheme } from '@/styles/theme'
import { CompactEmptyState } from '@/components/ui/CompactEmptyState'
import { ReadOnlyNotice } from '@/components/ui/ReadOnlyNotice'
import { PageHeader } from '@/components/ui/PageHeader'
import styles from './AppLayout.module.scss'
import { AuthenticatedAppMenu } from '@/components/domains/common/AuthenticatedAppMenu'
import logo from '@/assets/BAL-logo.svg'
import { useAuth } from '@/auth/authProvider'
import { titleForPath } from '@/routes/navigation'
import { SessionTimer } from '@/components/domains/common/SessionTimer/SessionTimer'

const routesWithoutAccount = new Set(['/login'])

const UnauthenticatedAppMenu: React.FC = () => {
  return (
    <nav
      className={styles.menu}
      data-type="unauthenticated"
      data-relation="app-layout"
    >
      <ul>
        <li className={styles.menuElement}>
          <a aria-current="page" href="/" draggable={false}>
            Strona główna
          </a>
        </li>
      </ul>
    </nav>
  )
}

export const AppLayout: React.FC = () => {
  const { pathname } = useLocation()
  const { user } = useAuth()

  const customizeRenderEmpty = () => <CompactEmptyState />

  return (
    <div className={styles.page}>
      <ConfigProvider
        renderEmpty={customizeRenderEmpty}
        theme={appTheme}
      >
        <App>
          <div className={styles.headerContainer}>
            <header className={styles.header}>
              <h1 className={styles.logo}>
                <Link to="/home" draggable={false}>
                  <img src={logo} alt="logo" draggable={false} />
                </Link>
              </h1>

              {routesWithoutAccount.has(pathname) ? (
                <UnauthenticatedAppMenu />
              ) : (
                <AuthenticatedAppMenu />
              )}
            </header>
            <SessionTimer />
            {user?.basicInfo?.users_login.endsWith("@demo.invalid") && <ReadOnlyNotice />}
            {user?.basicInfo?.users_statusID === 3 ? null : (
              <>
                <PageHeader className={styles.navigationDetails} title={titleForPath(pathname)}>{user?.basicInfo?.users_name}</PageHeader>
              </>
            )}
          </div>
          <main className={styles.main}>
            <Outlet />
          </main>
        </App>
      </ConfigProvider>
    </div>
  )
}
