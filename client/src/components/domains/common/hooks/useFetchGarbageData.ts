import { useQuery } from '@apollo/client'
import { type FetchDateType } from '../../user/statistics/interfaces/StatisticInterfaces'
import { graphql } from '@/gql'

const GarbageDataQuery = graphql(`
  query UserGarbageGet($props: UserGarbageGetQueryProps!) {
    user {
      garbage {
        get {
          result(props: $props) {
            pieChart {
              total
              garbageTypes {
                color
                mass
                type
                typeID
              }
            }
            lineChart {
              garbage_sum
              garbage_typeID
              month
              monthIndex
              waste_name
              garbage_fullDate
            }
          }
        }
      }
    }
  }
`)

export function useFetchGarbageData({ date }: { date: FetchDateType | null }) {
  const { data, loading, error } = useQuery(GarbageDataQuery, {
    skip: !date,
    variables: {
      props: {
        garbage_startDate: date?.startDate ?? '',
        garbage_endDate: date?.endDate ?? '',
      },
    },
    fetchPolicy: 'no-cache',
  })
  // A new date selection or failure must not display the previous report.
  return {
    loading,
    error,
    garbageData: date && !loading && !error ? data?.user?.garbage?.get?.result ?? null : null,
  }
}
