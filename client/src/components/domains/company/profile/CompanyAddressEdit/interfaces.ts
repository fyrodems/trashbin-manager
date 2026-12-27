import { type Address } from '../CompanyAddressesPanel/interfaces'

export interface AddAddressFormValues {
  voivodeship?: number | string
  municipality?: number | string
  usersAddress_communityID: number
  usersAddress_street: string
  usersAddress_houseNumber: string
  usersAddress_apartamentNumber?: string | null
  usersAddress_postCode: string
  usersAddress_city: string
  usersAddress_typeID: number
}

export interface CompanyAddressAddProps {
  addressData: Address
  refetch: () => void
}
