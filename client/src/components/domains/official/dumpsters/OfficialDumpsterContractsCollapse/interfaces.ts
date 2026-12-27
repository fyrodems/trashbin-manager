export interface OfficialDumpsterContractsCollapseProps {
  contracts: Array<DumpsterContract | null>
  refetch: () => Promise<unknown>
}

export interface ContractActionsProps {
  contract: DumpsterContract
}

export interface DumpsterContract {
  dumpsterContract_ID: number
  dumpsterContract_number: string
  dumpsterContract_dumpsterID: number
  dumpsterContract_dateFrom: string
  dumpsterContract_dateTo: string
  dumpsterContract_statusID: number
  dumpsterContract_communityID?: number
  rates?: Array<DumpsterRate | null> | null
}

export interface DumpsterRate {
  rate_ID: number
  rate_value: number
  rate_dumpsterContractID?: number | null
  rate_typeID: number
  rate_statusID: number
  rate_userContractID?: number | null
}
