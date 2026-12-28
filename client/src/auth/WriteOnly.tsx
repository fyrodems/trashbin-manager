import type { ComponentType } from 'react'
import { useDemoMode } from './demoMode'
import { useAuth } from './authProvider'

export function useWriteAllowed() {
  const mode = useDemoMode()
  const { user, loading } = useAuth()
  return mode === 'local' && !loading && !user?.basicInfo?.users_login.endsWith('@demo.invalid')
}

/** Never mount legacy write-only forms in demo or while discovery is uncertain. */
export function writeOnly<P extends object>(Component: ComponentType<P>): ComponentType<P> {
  return function WriteOnly(props: P) {
    return useWriteAllowed() ? <Component {...props} /> : null
  }
}
