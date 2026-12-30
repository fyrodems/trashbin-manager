import { QueryState } from '@/components/domains/common/QueryState'
import { useQuery } from '@apollo/client'
import { useState } from 'react'
import { Space } from 'antd'
import { ActionButton as Button } from '@/components/ui/ActionButton'
import { DataSection } from '@/components/ui/DataSection'
import { CompanyReportColumnChart } from '../../statistics/CompanyReportColumnChart/CompanyReportColumnChart'
import { CompanyGarbageSearchForm } from '../../statistics/CompanyGarbageSearchForm/CompanyGarbageSearchForm'
import { CompanyReportSmall } from '../../statistics/CompanyReportSmall/CompanyReportSmall'
import { graphql } from '@/gql'
import { formatDate } from '@/utils/formatters'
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

  const { data, loading, error, refetch } = useQuery(companyGarbageQuery, {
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
    <>
      <CompanyReportSmall allGarbage={allGarbage ?? undefined} garbageLoading={loading} />
      <DataSection title="Statystyki odpadów">
        {allGarbage && (
          <Space wrap style={{ marginBottom: 16 }}>
            <Button onClick={() => setPeriod(null)} disabled={!period} disabledReason="Już wyświetlasz całą dostępną historię.">Pokaż wszystkie</Button>
            <CompanyGarbageSearchForm setPeriod={setPeriod} />
            <span>{period ? `${formatDate(period.dateFrom)} – ${formatDate(period.dateTo)}` : 'Cała dostępna historia'}</span>
          </Space>
        )}
        {!allGarbage ? <QueryState loading={loading} error={error} retry={refetch} />
          : chartData?.length ? <CompanyReportColumnChart allGarbage={chartData} />
          : <QueryState loading={selected.loading} error={selected.error} retry={selected.refetch} empty="Brak odczytów w tym okresie" />}
      </DataSection>
    </>
  )
}
