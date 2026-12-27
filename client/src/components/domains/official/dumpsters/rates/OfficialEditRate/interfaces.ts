export interface RateValues {
  rate_value: number
  rate_typeID: number
}

export interface RateUpdateProps {
  refetch: () => Promise<unknown>
  rateData: {
    rate_ID: number
    rate_value: number
    rate_typeID: number
  }
}
