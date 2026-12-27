import { useEffect, useRef, useState, useCallback } from 'react'
import { NavLink } from 'react-router-dom'
import { App, Button } from 'antd'
import styles from './AuthenticatedAppMenu.module.scss'
import { useAuth } from '@/auth/authProvider'
import { logout } from '@/auth/authClient'
import { HamburgerMenu } from '@/components/domains/common/Hamburger'
import { isMobileWidth } from '@/utils/functions'
import { menuForRole } from '@/routes/navigation'

export const AuthenticatedAppMenu: React.FC = () => {
  const [isDropdownOpen, setDropdownOpen] = useState<boolean>(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const { loggedIn, loading, user } = useAuth()

  const [loggingOut, setLoggingOut] = useState(false)
  const { notification } = App.useApp()
  const handleLogout = async () => {
    setLoggingOut(true)
    try { await logout() } catch {
      setLoggingOut(false)
      notification.error({ message: 'Nie udało się wylogować. Spróbuj ponownie.', placement: 'bottomRight' })
    }
  }

  const menuList = menuForRole(user?.userType)

  // dropdown ref
  const handleOutsideClick = useCallback(
    (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false)
      }
    },
    [setDropdownOpen]
  )

  const handleNavLinkClick = () => {
    setDropdownOpen(false)
  }

  useEffect(() => {
    window.addEventListener('click', handleOutsideClick)

    return () => {
      window.removeEventListener('click', handleOutsideClick)
    }
  }, [handleOutsideClick])

  if (loading || !loggedIn) {
    return null
  }

  /* menu */

  const mobileNavBar = (
    <>
      <div>
        <HamburgerMenu
          setDropdownOpen={setDropdownOpen}
          isDropdownOpen={isDropdownOpen}
        />
      </div>
      {isDropdownOpen && (
        <nav className={`${styles.mobileNavigation}`}>
          <ul>
            {menuList.map((menuItem) => {
              return (
                <li key={menuItem.link}>
                  <NavLink onClick={handleNavLinkClick} to={menuItem.link}>
                    {menuItem.label}
                  </NavLink>
                </li>
              )
            })}
          </ul>

          <div className={styles.accountWrapper}>
            <div className={styles.userName}>{user?.basicInfo?.users_name}</div>
            <div className={styles.userActions}>
              <Button
                onClick={() => void handleLogout()}
                loading={loggingOut}
                type="primary"
                className={styles.logoutButton}
              >
                Wyloguj
              </Button>
            </div>
          </div>
        </nav>
      )}
    </>
  )

  const desktopNavBar = (
    <div>
      <nav className={`${styles.desktopNavigation}`}>
        <ul>
          {menuList.map((menuItem) => {
            return (
              <li key={menuItem.link}>
                <NavLink
                  to={menuItem.link}
                  draggable={false}
                  className={({ isActive }) =>
                    isActive ? styles.activeNav : ''
                  }
                >
                  {menuItem.label}
                </NavLink>
              </li>
            )
          })}
          <Button
            onClick={() => void handleLogout()}
            loading={loggingOut}
            type="primary"
            className={styles.logoutButton}
          >
            Wyloguj
          </Button>
        </ul>
      </nav>
    </div>
  )

  return (
    <div
      className={styles.menuWrapper}
      data-name="dropdownRef"
      ref={dropdownRef}
    >
      {isMobileWidth() ? mobileNavBar : desktopNavBar}
    </div>
  )
}
