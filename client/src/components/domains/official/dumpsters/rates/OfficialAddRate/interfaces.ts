export interface OfficialAddRateProps {
  contractID: number
  rates: DumpsterRate[]
  refetch: () => Promise<unknown>
}

export interface DumpsterRate {
  rate_ID: number
  rate_value: number
  rate_dumpsterContractID?: number | null
  rate_typeID: number
  rate_statusID: number
  rate_userContractID?: number | null
}
