export interface OfficialDumpsterContractsRatesProps {
  rates: Array<{
    rate_ID: number
    rate_typeID: number
    rate_value: number
  }>
  refetch: () => Promise<unknown>
}
