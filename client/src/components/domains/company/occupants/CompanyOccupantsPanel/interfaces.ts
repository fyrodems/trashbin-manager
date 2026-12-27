import { type FoundUser } from '../CompanySearchOccupant/interfaces'

export interface OfficialUserOccupantSearchType extends FoundUser {
  connection_ID?: number | null
}

export interface DataType extends OfficialUserOccupantSearchType {
  key: React.Key
}

export interface CompanyOccupantsPanelProps {
  occupants: OfficialUserOccupantSearchType[]
  refetch: () => Promise<unknown>
}
