import { QueryState } from '@/components/domains/common/QueryState'
import { useMemo } from 'react'
import { useQuery } from '@apollo/client'
import { DataSection } from '@/components/ui/DataSection'
import { UserReportForLast30DaysGarbageLineChart } from '../../mainView/UserReportForLast30DaysGarbageLineChart/UserReportForLast30DaysGarbageLineChart'
import { UserCardsPreview } from '../../mainView/UserCardsPreview/UserCardsPreview'
import { UserContracts } from '../../contracts/UserContracts/UserContracts'
import styles from './UserMainView.module.scss'
import { graphql } from '@/gql'
import { DonutChart } from '@/components/domains/common/DonutChart'
import { useFetchGarbageData } from '@/components/domains/common/hooks/useFetchGarbageData'

const UserCardsInfoQuery = graphql(`
  query UserCardsInfo {
    user {
      card {
        cardsAndDumpsters {
          dumpsters {
            dumpster_city
            dumpster_houseNumbers
            dumpster_name
            dumpster_street
          }
          usersCards_ID
          usersCards_number
        }
      }
    }
  }
`)

const userContractsQuery = graphql(`
  query UserContractGet {
    user {
      contract {
        get {
          userContracts {
            usersContract_ID
            usersContract_userID
            usersContract_number
            usersContract_dateFrom
            usersContract_dateTo
            usersContract_statusID
            usersContract_communityID
            rates {
              paper
              plastic
              glass
              bio
              mixed
            }
          }
          housingAssociationContracts {
            dumpsterContract_ID
            dumpsterContract_number
            dumpsterContract_dumpsterID
            dumpsterContract_dateFrom
            dumpsterContract_dateTo
            dumpsterContract_statusID
            dumpsterContract_communityID
            rates {
              paper
              plastic
              glass
              bio
              mixed
            }
          }
        }
      }
    }
  }
`)

export const UserView: React.FC = () => {
  const datePeriod = useMemo(() => {
    const dateNow = new Date()
    const endDate = new Date(dateNow).toISOString().split('T')[0]
    const startDate = new Date(dateNow.setMonth(dateNow.getMonth() - 1))
      .toISOString()
      .split('T')[0]

    return { startDate, endDate }
  }, [])
  const { garbageData, loading: garbageLoading, error: garbageError } = useFetchGarbageData({ date: datePeriod })

  const { data: userCardsInfo, loading: cardsLoading, error: cardsError, refetch: retryCards } =
    useQuery(UserCardsInfoQuery, { fetchPolicy: 'no-cache' })

  const { data: contractsData, loading: contractsLoading, error: contractsError, refetch: retryContracts } =
    useQuery(userContractsQuery, { fetchPolicy: 'no-cache' })

  const cards = userCardsInfo?.user?.card?.cardsAndDumpsters
  return (
    <>
      <DataSection title="Ostatnie 30 dni" reserve="chart">
        {garbageLoading || garbageError || !garbageData ? (
          <QueryState loading={garbageLoading} error={garbageError} empty="Brak odczytów w tym okresie" />
        ) : (
          <div className={styles.chartWrapper}>
            {garbageData.lineChart && <UserReportForLast30DaysGarbageLineChart last30DaysGarbages={garbageData.lineChart} />}
            {garbageData.pieChart && <DonutChart chartData={garbageData.pieChart} />}
          </div>
        )}
      </DataSection>
      <DataSection title="Karty">
        {cardsLoading || cardsError || !cards?.length
          ? <QueryState loading={cardsLoading} error={cardsError} empty="Brak kart" retry={retryCards} />
          : <UserCardsPreview cards={cards} />}
      </DataSection>
      <DataSection title="Umowy">
        {contractsLoading || contractsError ? <QueryState loading={contractsLoading} error={contractsError} retry={retryContracts} /> : (
          <UserContracts userContractsData={{
            housingAssociation: contractsData?.user?.contract?.get?.housingAssociationContracts,
            userContracts: contractsData?.user?.contract?.get?.userContracts,
          }} />
        )}
      </DataSection>
    </>
  )
}
