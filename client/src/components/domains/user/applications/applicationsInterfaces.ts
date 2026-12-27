import type { UserApplicationsGetQuery } from '@/gql/graphql'

export interface UserAddressApplictionListProps {
  applicationList?: UserAddressApplication[]
}



export interface CancelApplicationValue {
  application_ID: number
  applicationCategory: string
}

export interface UserCardsApplictionListProps {
  applicationList?: UserCardApplication[]
}


export interface UserDumpsterApplictionListProps {
  applicationList?: UserDumpsterApplication[]
}

export interface UserPersonalDataApplicationListProps {
  applicationList?: PersonalDataApplication[]
}

export type UserApplications = NonNullable<NonNullable<NonNullable<UserApplicationsGetQuery['user']>['applications']>['get']>

export interface UserInfoType {
  users_ID: number
  users_name: string
  users_identificationNumber: string
  users_login: string
  users_password: string
  users_phoneNumber?: string
  users_statusID: number
  users_typeID: number
  addresses?: UsersAddressInfoType[]
}

export interface UsersAddressInfoType {
  usersAddress_ID: number
  usersAddress_userID: number
  usersAddress_street: string
  usersAddress_houseNumber: string
  usersAddress_apartamentNumber?: string
  usersAddress_postCode: string
  usersAddress_city: string
  usersAddress_typeID: number
  usersAddress_communityID: number
}







export type UserAddressApplication = UserApplications['address'][number]

export type UserCardApplication = UserApplications['cards'][number]

export type UserDumpsterApplication = UserApplications['dumpsters'][number]

export type PersonalDataApplication = UserApplications['personalData'][number]
