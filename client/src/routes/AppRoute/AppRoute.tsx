import { lazy } from 'react'
import { useAuth } from '@/auth/authProvider'
const UserView = lazy(() => import('@/components/domains/user/views/UserMainView').then(module => ({ default: module.UserView })))
const OfficialView = lazy(() => import('@/components/domains/official/view/OfficialMainView').then(module => ({ default: module.OfficialView })))
const AdminView = lazy(() => import('@/components/domains/admin/AdminView').then(module => ({ default: module.AdminView })))
const CompanyView = lazy(() => import('@/components/domains/company/views/CompanyMainView/CompanyMainView').then(module => ({ default: module.CompanyView })))
import { UserType } from '@/types/UserType'
import { Status } from '@/types/Status'

export const AppRoute: React.FC = () => {
  const { user } = useAuth()
  if (!user) {
    return null
  }

  // if user is normal users
  if (
    user.userType === UserType.USER &&
    user.basicInfo.users_statusID === Status.ACTIVE
  ) {
    return <UserView />
  }

  // if user is official
  if (
    user.userType === UserType.OFFICIAL ||
    user.userType === UserType.SUPER_OFFICIAL
  ) {
    return <OfficialView />
  }

  // if user is company
  if (
    user.userType === UserType.COMPANY ||
    user.userType === UserType.HOUSING_ASSOCIATION
  ) {
    return <CompanyView />
  }

  // if user is admin
  if (user.userType === UserType.ADMIN) {
    return <AdminView />
  }

  return <div />
}
