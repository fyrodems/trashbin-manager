import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { App, Button } from 'antd'
import { useAuth } from '@/auth/authProvider'
import { logout } from '@/auth/authClient'
import { HamburgerMenu } from '@/components/domains/common/Hamburger'
import { menuForRole } from '@/routes/navigation'
import styles from './AuthenticatedAppMenu.module.scss'

export function AuthenticatedAppMenu({ demo }: { demo: boolean }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const { notification } = App.useApp()

  useEffect(() => setOpen(false), [pathname])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } catch {
      setLoggingOut(false)
      notification.error({ message: 'Nie udało się wylogować. Spróbuj ponownie.', placement: 'bottomRight' })
    }
  }

  return (
    <div className={styles.controls} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        trigger.current?.focus()
      }
    }}>
      <div className={styles.toggle}><HamburgerMenu ref={trigger} open={open} onToggle={() => setOpen(!open)} /></div>
      <nav id="app-navigation" aria-label="Nawigacja panelu" className={styles.nav} data-open={open}>
        <ul role="list">
          <li><NavLink to="/home" end onClick={() => setOpen(false)}>Pulpit</NavLink></li>
          {menuForRole(user?.userType).filter(item => !demo || item.link !== '/create-user').map(item => (
            <li key={item.link}>
              <NavLink
                to={item.link}
                aria-current={item.link === '/users' && pathname.startsWith('/user/') ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >{item.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Button loading={loggingOut} onClick={() => void handleLogout()}>Wyloguj</Button>
    </div>
  )
}
