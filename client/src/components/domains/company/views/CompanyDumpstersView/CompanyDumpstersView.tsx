import { QueryState } from '@/components/domains/common/QueryState'
import { useQuery } from '@apollo/client'
import { Divider, Card, Result } from 'antd'
import { InfoCircleTwoTone } from '@ant-design/icons'
import { CompanyDumpsterCardTitle } from '../../dumpsters/CompanyDumpsterCardTitle/CompanyDumpsterCardTitle'
import { CompanyDumpsterCardBins } from '../../dumpsters/CompanyDumpsterCardBins/CompanyDumpsterCardBins'
import { CompanyDumpsterContractsCollapse } from '../../dumpsters/CompanyDumpsterContractsCollapse/CompanyDumpsterContractsCollapse'
import { CompanyAddContractToDumpster } from '../../dumpsters/CompanyAddContractToDumpster/CompanyAddContractToDumpster'
import { graphql } from '@/gql'

const findDumpstersQuery = graphql(`
  query CompanyDumpstersGet {
    company {
      dumpsters {
        get {
          dumpster_ID
          dumpster_name
          dumpster_description
          dumpster_street
          dumpster_city
          dumpster_postCode
          dumpster_communityID
          dumpster_houseNumbers
          dumpster_hasError
          contracts {
            dumpsterContract_ID
            dumpsterContract_number
            dumpsterContract_dumpsterID
            dumpsterContract_dateFrom
            dumpsterContract_dateTo
            dumpsterContract_statusID
            dumpsterContract_communityID
            rates {
              rate_ID
              rate_value
              rate_dumpsterContractID
              rate_typeID
              rate_statusID
              rate_userContractID
            }
          }
          bins {
            dumpsterBin_ID
            dumpsterBin_dumpsterID
            dumpsterBin_isFull
            dumpsterBin_typeID
          }
        }
      }
    }
  }
`)

export const CompanyDumpstersView: React.FC = () => {
  const { data, refetch, loading, error } = useQuery(findDumpstersQuery, { notifyOnNetworkStatusChange: true, fetchPolicy: 'no-cache' })

  const dumpsters = data?.company?.dumpsters?.get ?? []
  if (loading || error) return <QueryState loading={loading} error={error} retry={refetch} />

  const dumpstersList = dumpsters.map((d) => (
    <Card
      key={d.dumpster_ID}
      style={{ margin: '20px auto' }}
      title={<CompanyDumpsterCardTitle dumpster={d} />}
      hoverable={true}
      extra={`ul.${d.dumpster_street}, ${d.dumpster_postCode} ${d.dumpster_city}`}
    >
      {d.bins && d.bins.length > 0 ? (
        <>
          <Divider>Zapełnienie kubłów</Divider>
          <CompanyDumpsterCardBins dumpster={d} />
        </>
      ) : (
        <Result
          icon={<InfoCircleTwoTone twoToneColor={'#99BA75'} />}
          title="Nie znaleziono kubłów w altanie"
        />
      )}
      {d.contracts && d.contracts.length > 0 ? (
        <>
          <Divider>Aktywne umowy</Divider>
          <CompanyDumpsterContractsCollapse
            contracts={d.contracts}
            refetch={refetch}
          />
        </>
      ) : (
        <Result
          icon={<InfoCircleTwoTone twoToneColor={'#99BA75'} />}
          title="Nie znaleziono kontraktów przypisanych do altany"
        />
      )}
      <CompanyAddContractToDumpster dumpster={d} refetch={refetch} />
    </Card>
  ))

  return (
    <>
      {dumpsters.length > 0 ? (
        dumpstersList
      ) : (
        <Result
          icon={<InfoCircleTwoTone twoToneColor={'#99BA75'} />}
          title="Nie znaleziono altan śmietnikowych"
        />
      )}
    </>
  )
}
