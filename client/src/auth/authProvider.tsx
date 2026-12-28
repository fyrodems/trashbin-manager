import {
  type PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { useQuery } from '@apollo/client'
import { graphql } from '@/gql'
import type { CurrentUserQuery } from '@/gql/graphql'

type CurrentUserData = NonNullable<NonNullable<NonNullable<CurrentUserQuery['user']>['info']>['get']>

// The auth state reflects what CurrentUser actually selects, rather than a
// legacy type that includes fields the query never requests.
export type AuthUser = Omit<CurrentUserData, 'addressInfo' | 'cards' | 'dumpsters'> & {
  addressInfo: NonNullable<CurrentUserData['addressInfo'][number]>[]
  cards: NonNullable<CurrentUserData['cards'][number]>[]
  dumpsters: NonNullable<CurrentUserData['dumpsters'][number]>[]
}

const isPresent = <T,>(value: T | null | undefined): value is T => value != null

function normalizeUser(user: CurrentUserData | null | undefined): AuthUser | null {
  if (!user) return null
  return {
    ...user,
    addressInfo: user.addressInfo.filter(isPresent),
    cards: user.cards.filter(isPresent),
    dumpsters: user.dumpsters.filter(isPresent),
  }
}

interface AuthInfo {
  loading: boolean
  user: AuthUser | null
  loggedIn: boolean
  refetchUserData: (
    variables?: Partial<Record<string, any>> | undefined
  ) => Promise<void>
  idleLoggedOut: boolean
  setIdleLoggedOut: React.Dispatch<React.SetStateAction<boolean>>
}

export const AuthContext = createContext<AuthInfo | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}

const currentUserQuery = graphql(`
  query CurrentUser {
    user {
      info {
        get {
          userType
          basicInfo {
            users_ID
            users_statusID
            users_name
            users_identificationNumber
            users_login
            users_phoneNumber
          }
          addressInfo {
            usersAddress_communityID
            usersAddress_typeID
            usersAddress_ID
            usersAddress_street
            usersAddress_houseNumber
            usersAddress_apartamentNumber
            usersAddress_postCode
            usersAddress_city
          }
          cards {
            usersCards_ID
            usersCards_number
          }
          dumpsters {
            dumpster_ID
            dumpster_name
          }
        }
      }
    }
  }
`)

export const AuthProvider: React.FC<PropsWithChildren<{}>> = ({ children }) => {
  const [idleLoggedOut, setIdleLoggedOut] = useState(() => {
    try { return sessionStorage.getItem('idle-logout') === 'true' } catch { return false }
  })
  useEffect(() => {
    try { sessionStorage.removeItem('idle-logout') } catch { /* storage may be disabled */ }
  }, [])
  const { data, error, loading, refetch } = useQuery(currentUserQuery, { fetchPolicy: 'network-only', notifyOnNetworkStatusChange: true, errorPolicy: 'none' })

  const auth: AuthInfo = {
    user: error || loading ? null : normalizeUser(data?.user?.info?.get),
    loggedIn:
      Boolean(data?.user?.info?.get) &&
      !error && !loading &&
      data?.user?.info?.get?.basicInfo?.users_statusID === 1,
    loading,
    async refetchUserData() {
      try {
        await refetch()
      } catch (error) {
        console.error('Error refetching user data')
      }
    },
    idleLoggedOut,
    setIdleLoggedOut,
  }

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}
