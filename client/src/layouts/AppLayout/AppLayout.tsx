/* eslint-disable unicorn/prefer-logical-operator-over-ternary */
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ConfigProvider, App } from 'antd'
import { MehOutlined } from '@ant-design/icons'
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

  const customizeRenderEmpty = () => (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <MehOutlined style={{ fontSize: 20 }} />
      <div>Brak danych</div>
    </div>
  )

  return (
    <div className={styles.page}>
      <ConfigProvider
        renderEmpty={customizeRenderEmpty}
        theme={{
          token: {
            fontFamily: 'Inter, sans-serif',
            colorPrimary: '#7dad51',
            colorError: '#c60202',
          },
          components: {
            Button: {
              borderRadius: 5,
              padding: 30,
              colorPrimary: '#7dad51',
            },
          },
        }}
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
            {user?.basicInfo?.users_login.endsWith("@demo.invalid") && <div style={{ textAlign: "center", padding: 8, background: "#eef6e7" }}>Demo · fikcyjne dane · tylko odczyt</div>}
            {user?.basicInfo?.users_statusID === 3 ? null : (
              <>
                <div className={styles.navigationDetails}>
                  <div>
                    {titleForPath(pathname)}
                  </div>
                  {user?.basicInfo?.users_name}
                </div>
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
