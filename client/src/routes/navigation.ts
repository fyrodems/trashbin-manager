import { UserType } from '@/types/UserType'

const { USER, OFFICIAL, SUPER_OFFICIAL, COMPANY, HOUSING_ASSOCIATION } = UserType
const officials = [OFFICIAL, SUPER_OFFICIAL]
const companies = [COMPANY, HOUSING_ASSOCIATION]

/** UI metadata only. The API remains responsible for authorization. */
type RouteMetadata = { roles: readonly UserType[]; title: string; label?: string }
export const protectedRoutes = {
  profile: { roles: [USER], title: 'Mój profil' },
  cards: { roles: [USER, ...companies], title: 'Karty dostępu' },
  applications: { roles: [USER], title: 'Przegląd wniosków' },
  statistics: { roles: [USER], title: 'Statystyki' },
  users: { roles: officials, title: 'Znajdź użytkownika', label: 'Wyszukiwarka użytkowników' },
  'user/:id': { roles: officials, title: 'Profil mieszkańca' },
  'create-user': { roles: officials, title: 'Tworzenie konta', label: 'Utwórz konto użytkownika' },
  officials: { roles: [SUPER_OFFICIAL], title: 'Lista urzędników' },
  dumpster: { roles: officials, title: 'Altany śmietnikowe' },
  'archived-applications': { roles: officials, title: 'Archiwalne wnioski' },
  'company-profile': { roles: companies, title: 'Profil', label: 'Mój profil' },
  'company-dumpsters': { roles: companies, title: 'Altany śmietnikowe' },
  'card-orders': { roles: companies, title: 'Zamówienia kart' },
  'company-occupants': { roles: [HOUSING_ASSOCIATION], title: 'Użytkownicy', label: 'Użytkownicy w spółdzielni' },
} satisfies Record<string, RouteMetadata>

export type ProtectedPath = keyof typeof protectedRoutes

const menuOrder: Partial<Record<UserType, ProtectedPath[]>> = {
  [USER]: ['profile', 'statistics', 'cards', 'applications'],
  [OFFICIAL]: ['users', 'create-user', 'dumpster', 'archived-applications'],
  [SUPER_OFFICIAL]: ['users', 'create-user', 'officials', 'dumpster', 'archived-applications'],
  [COMPANY]: ['company-profile', 'company-dumpsters', 'cards', 'card-orders'],
  [HOUSING_ASSOCIATION]: ['company-profile', 'company-occupants', 'company-dumpsters', 'cards', 'card-orders'],
}

export function canAccessRoute(path: ProtectedPath, role: number) {
  return (protectedRoutes[path].roles as readonly number[]).includes(role)
}

export function menuForRole(role?: number) {
  if (role === undefined) return []
  return (menuOrder[role as UserType] ?? [])
    .filter(path => canAccessRoute(path, role))
    .map(path => {
      const metadata: RouteMetadata = protectedRoutes[path]
      return { link: '/' + path, label: metadata.label ?? metadata.title }
    })
}

const dashboardTitles: Partial<Record<UserType, string>> = {
  [USER]: 'Pulpit mieszkańca',
  [OFFICIAL]: 'Pulpit urzędnika',
  [SUPER_OFFICIAL]: 'Pulpit superurzędnika',
  [COMPANY]: 'Pulpit firmy',
  [HOUSING_ASSOCIATION]: 'Pulpit spółdzielni',
  [UserType.ADMIN]: 'Panel administratora',
}

export function titleForPath(pathname: string, role?: UserType) {
  if (pathname === '/home') return (role && dashboardTitles[role]) || 'Pulpit'
  const path = pathname.replace(/^\//, '').replace(/\/$/, '')
  if (/^user\/[^/]+$/.test(path)) return protectedRoutes['user/:id'].title
  return Object.prototype.hasOwnProperty.call(protectedRoutes, path)
    ? protectedRoutes[path as ProtectedPath].title
    : ''
}
