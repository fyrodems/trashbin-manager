import { type FoundUser } from '../CompanySearchOccupant/interfaces'

export interface FoundUsersListProps {
  findUserLoading: boolean
  usersList: FoundUser[]
  occupantsToAdd: FoundUser[]
  setOccupantsToAdd: React.Dispatch<React.SetStateAction<FoundUser[]>>
  refetch: () => Promise<unknown>
}

export interface DataType {
  key: React.Key
  ID: number
  name: string
  login: string
  phoneNumber?: string | null
  statusID: number
}
