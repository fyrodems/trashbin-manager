import { useDemoMode, discoverDemo } from '@/auth/demoMode'
import { DataSection } from '@/components/ui/DataSection'
import { useWriteAllowed } from '@/auth/WriteOnly'
import { useSandboxCapability } from '@/auth/sandboxClient'
import { lazy, type ReactElement } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { AppRoute } from './AppRoute'
import { AuthLayout } from '@/layouts/AuthLayout'
import { GuestLoginLayout } from '@/layouts/AppLayout/GuestLoginLayout'
import { useAuth } from '@/auth/authProvider'
import { canAccessRoute, protectedRoutes, type ProtectedPath } from './navigation'
import { RouteContent, RouteError } from './RouteContent'

const OfficialFoundUserView = lazy(() => import('../components/domains/official/view/OfficialFoundUserView/OfficialFoundUserView').then(module => ({ default: module.OfficialFoundUserView })))
const Root = lazy(() => import('./Root').then(module => ({ default: module.Root })))
const loadLoginView = () => import('@/components/domains/guest/LoginView')
const LoginView = lazy(() => loadLoginView().then(module => ({ default: module.LoginView })))
// A direct login visit needs the chooser. Start the chooser and
// fail-closed discovery in parallel, rather than waiting for authentication.
if (window.location.pathname === '/login') {
  void loadLoginView().catch(() => undefined)
  void discoverDemo()
}
const RegisterView = lazy(() => import('@/components/domains/guest/RegisterView').then(module => ({ default: module.RegisterView })))
const UserProfileView = lazy(() => import('@/components/domains/user/views/UserProfileView/UserProfileView').then(module => ({ default: module.UserProfileView })))
const UserCardsView = lazy(() => import('@/components/domains/user/views/UserCardsView/UserCardsView').then(module => ({ default: module.UserCardsView })))
const UserApplicationsView = lazy(() => import('@/components/domains/user/views/UserApplicationsView/UserApplicationsView').then(module => ({ default: module.UserApplicationsView })))
const UserStatisticsView = lazy(() => import('@/components/domains/user/views/UserStatisticsView/UserStatisticsView').then(module => ({ default: module.UserStatisticsView })))
const OfficialSearchUserView = lazy(() => import('@/components/domains/official/view/OfficialSearchUserView/OfficialSearchUserView').then(module => ({ default: module.OfficialSearchUserView })))
const OfficialCreateNewUserView = lazy(() => import('@/components/domains/official/view/OfficialCreateNewUserView/OfficialCreateNewUserView').then(module => ({ default: module.OfficialCreateNewUserView })))
const OfficialDumpstersView = lazy(() => import('@/components/domains/official/view/OfficialDumpstersView/OfficialDumpstersView').then(module => ({ default: module.OfficialDumpstersView })))
const OfficialArchivedApplicationsView = lazy(() => import('@/components/domains/official/view/OfficialArchivedApplicationsView/OfficialArchivedApplicationsView').then(module => ({ default: module.OfficialArchivedApplicationsView })))
const SuperOfficialCreateOfficialView = lazy(() => import('@/components/domains/official/view/SuperOfficialCreateOfficialView/SuperOfficialCreateOfficialView').then(module => ({ default: module.SuperOfficialCreateOfficialView })))
const CompanyDumpstersView = lazy(() => import('@/components/domains/company/views/CompanyDumpstersView/CompanyDumpstersView').then(module => ({ default: module.CompanyDumpstersView })))
const CompanyProfileView = lazy(() => import('@/components/domains/company/views/CompanyProfileView/CompanyProfileView').then(module => ({ default: module.CompanyProfileView })))
const CompanyCardsOrdersPanel = lazy(() => import('@/components/domains/company/cards/CompanyCardsOrdersPanel/CompanyCardsOrdersPanel').then(module => ({ default: module.CompanyCardsOrdersPanel })))
const PasswordReminder = lazy(() => import('@/components/domains/guest/PasswordReminder').then(module => ({ default: module.PasswordReminder })))
const CompanyOccupantsView = lazy(() => import('@/components/domains/company/views/CompanyOccupantsView/CompanyOccupantsView').then(module => ({ default: module.CompanyOccupantsView })))

function RegisterRoute() {
  const mode = useDemoMode()
  if (mode === 'loading') return <p role="status">Ładowanie…</p>
  if (mode === 'error') return <div role="alert">Nie udało się pobrać konfiguracji demo. <button onClick={() => void discoverDemo()}>Ponów</button></div>
  return mode === 'local' ? <RouteContent><RegisterView /></RouteContent> : <Navigate to="/login" replace />
}

function RoleRoute({ path, element }: { path: ProtectedPath; element: ReactElement }) {
  const { user } = useAuth()
  const canWrite = useWriteAllowed()
  const canCreateSynthetic = useSandboxCapability('CREATE_RESIDENT')
  if (user && canAccessRoute(path, user.userType) && path === 'create-user' && !canWrite) return canCreateSynthetic ? <p>Utwórz fikcyjnego mieszkańca, wybierając operację „Utwórz fikcyjnego mieszkańca” w panelu sandboxa powyżej. Konta demonstracyjne nie otrzymują danych logowania.</p> : <p>Tworzenie kont jest niedostępne w trybie tylko do odczytu.</p>
  return user && canAccessRoute(path, user.userType)
    ? <DataSection><RouteContent>{element}</RouteContent></DataSection>
    : <Navigate to="/login" replace />
}

const routeViews = {
  'profile': <UserProfileView />,
  'cards': <UserCardsView />,
  'applications': <UserApplicationsView />,
  'statistics': <UserStatisticsView />,
  'users': <OfficialSearchUserView />,
  'user/:id': <OfficialFoundUserView />,
  'create-user': <OfficialCreateNewUserView />,
  'officials': <SuperOfficialCreateOfficialView />,
  'dumpster': <OfficialDumpstersView />,
  'archived-applications': <OfficialArchivedApplicationsView />,
  'company-profile': <CompanyProfileView />,
  'company-dumpsters': <CompanyDumpstersView />,
  'card-orders': <CompanyCardsOrdersPanel />,
  'company-occupants': <CompanyOccupantsView />,
} satisfies Record<ProtectedPath, ReactElement>

const roleRoutes: RouteObject[] = (Object.keys(protectedRoutes) as ProtectedPath[]).map(path => ({
  path,
  element: <RoleRoute path={path} element={routeViews[path]} />,
}))

export const router = createBrowserRouter([
  { path: '/', element: <RouteContent><Root /></RouteContent>, errorElement: <RouteError /> },
  { element: <GuestLoginLayout />, errorElement: <RouteError />, children: [{ element: <AuthLayout access="loggedOut" fallback="/home" />, children: [{ path: 'login', element: <RouteContent><LoginView /></RouteContent> }] }] },
  {
    path: '/',
    lazy: async () => ({ Component: (await import('../layouts/AppLayout')).AppLayout }),
    errorElement: <RouteError />,
    children: [
      {
        element: <AuthLayout access="loggedOut" fallback="/home" />,
        children: [
          { path: 'register', element: <RegisterRoute /> },
          { path: 'forgot', element: <RouteContent><PasswordReminder /></RouteContent> },
        ],
      },
      {
        element: <AuthLayout access="loggedIn" />,
        children: [
          { path: 'home', element: <RouteContent><AppRoute /></RouteContent> },
          ...roleRoutes,
        ],
      },
    ],
  },
  { path: '*', element: <RouteError /> },
])
