import { QueryState } from '@/components/domains/common/QueryState'
import { useQuery } from '@apollo/client'
import { useState } from 'react'
import { Button, Divider } from 'antd'
import { CompanyReportColumnChart } from '../../statistics/CompanyReportColumnChart/CompanyReportColumnChart'
import { CompanyGarbageSearchForm } from '../../statistics/CompanyGarbageSearchForm/CompanyGarbageSearchForm'
import { CompanyReportSmall } from '../../statistics/CompanyReportSmall/CompanyReportSmall'
import { CompanyReportErrors } from '../../statistics/CompanyReportErrors/CompanyReportErrors'
import { graphql } from '@/gql'
import { getPreviousMonthGarbage } from '@/utils/months'
import { useAuth } from '@/auth/authProvider'

const companyGarbageQuery = graphql(`
  query CompanyGarbageGet($props: CompanyGarbageGetQueryProps!) {
    company {
      garbage {
        get(props: $props) {
          dumpsterID
          garbage {
            paper
            glass
            bio
            plastic
            mixed
          }
        }
      }
    }
  }
`)

export const CompanyView: React.FC = () => {
  const { user } = useAuth()
  const [period, setPeriod] = useState<{ dateFrom: string; dateTo: string } | null>(null)

  const { data, loading, error } = useQuery(companyGarbageQuery, {
    fetchPolicy: 'no-cache',
    variables: {
      props: {
        company_ID: user?.basicInfo?.users_ID ?? 0,
        garbage_dateFrom: '1000-01-01',
        garbage_dateTo: getPreviousMonthGarbage().today,
      },
    },
  })

  const allGarbage = !loading && !error ? data?.company?.garbage?.get : undefined
  const selected = useQuery(companyGarbageQuery, {
    skip: !period,
    fetchPolicy: 'no-cache',
    variables: { props: { company_ID: user?.basicInfo.users_ID ?? 0, garbage_dateFrom: period?.dateFrom ?? '', garbage_dateTo: period?.dateTo ?? '' } },
  })
  const chartData = period ? (!selected.loading && !selected.error ? selected.data?.company?.garbage?.get : undefined) : allGarbage
  return (
    <main>
      <Divider>Statystki</Divider>
      {(loading || error || !allGarbage) && <QueryState loading={loading} error={error} />}
      {allGarbage && (
        <>
          {chartData ? <CompanyReportColumnChart allGarbage={chartData} /> : <QueryState loading={selected.loading} error={selected.error} />}

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
              margin: '30px',
            }}
          >
            <Button
              style={{ borderRadius: '5px' }}
              onClick={() => {
                setPeriod(null)
              }}
            >
              Pokaż wszystkie
            </Button>
            <CompanyGarbageSearchForm setPeriod={setPeriod} />
          </div>

          <CompanyReportSmall allGarbage={allGarbage} />
          <CompanyReportErrors />
        </>
      )}
    </main>
  )
}
