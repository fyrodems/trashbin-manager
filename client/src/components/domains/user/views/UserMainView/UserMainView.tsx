import { QueryState } from '@/components/domains/common/QueryState'
import { useMemo } from 'react'
import { useQuery } from '@apollo/client'
import { Alert, Divider, Spin } from 'antd'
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

  const { data: userCardsInfo, loading: isLoadinguserCardsInfo, error: cardsError } =
    useQuery(UserCardsInfoQuery, { fetchPolicy: 'no-cache' })

  const { data: contractsData, loading: isLoadingUserContract, error: contractsError } =
    useQuery(userContractsQuery, { fetchPolicy: 'no-cache' })

  return (
    <>
      {isLoadinguserCardsInfo || isLoadingUserContract ? (
        <div style={{ height: '80vh', display: 'grid', placeItems: 'center' }}>
          <Spin size="large" />
        </div>
      ) : (
        <div className={styles.section}>
          <Divider>Ostatnie 30 dni</Divider>
          {(garbageLoading || garbageError || !garbageData) && <QueryState loading={garbageLoading} error={garbageError} />}
          <div className={styles.chartWrapper}>
            {garbageData?.pieChart && (
              <DonutChart chartData={garbageData.pieChart} />
            )}
            {garbageData?.lineChart && (
              <UserReportForLast30DaysGarbageLineChart
                last30DaysGarbages={garbageData.lineChart}
              />
            )}
          </div>

          <Divider>Karty</Divider>
          {cardsError ? <QueryState error={cardsError} /> : userCardsInfo?.user?.card?.cardsAndDumpsters?.length ? (
            <UserCardsPreview cards={userCardsInfo.user.card.cardsAndDumpsters} />
          ) : <QueryState empty="Brak kart" />}
          <Divider>Umowy</Divider>
          {contractsError ? <QueryState error={contractsError} /> : (
            <UserContracts userContractsData={{
              housingAssociation: contractsData?.user?.contract?.get?.housingAssociationContracts,
              userContracts: contractsData?.user?.contract?.get?.userContracts,
            }} />
          )}

          {/*  <Divider>Historia płatnicza</Divider>
          <div>Do implementacji</div> */}
        </div>
      )}
    </>
  )
}
