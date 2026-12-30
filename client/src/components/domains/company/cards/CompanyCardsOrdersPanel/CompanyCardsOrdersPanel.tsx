import { StatusBadge } from '@/components/ui/StatusBadge'
import { useQuery } from '@apollo/client'
import Table, { type ColumnsType } from 'antd/es/table'
import { Divider, Result } from 'antd'
import { InfoCircleTwoTone } from '@ant-design/icons'
import { CompanyCardsOrdersAdd } from '../CompanyCardsOrdersAdd/CompanyCardsOrdersAdd'
import { type DataType } from '../interfaces'
import styles from './CompanyCardsOrdersPanel.module.scss'
import { graphql } from '@/gql'
import { QueryState } from '@/components/domains/common/QueryState'
import {
  generateDateLabel,

  reverseArray,
} from '@/utils/applicationUtils'

const companyCardsQuery = graphql(`
  query CompanyCardsGet {
    company {
      cards {
        get {
          cardsBulkOrder_ID
          cardsBulkOrder_userID
          cardsBulkOrder_numOfCards
          cardsBulkOrder_statusID
          cardsBulkOrder_orderDate
        }
      }
    }
  }
`)

export const CompanyCardsOrdersPanel: React.FC = () => {
  const { data, loading, error, refetch } = useQuery(companyCardsQuery, { fetchPolicy: 'no-cache', notifyOnNetworkStatusChange: true })
  if (loading || error) return <QueryState loading={loading} error={error} retry={refetch} />
  const companyCards = data?.company?.cards?.get ?? []

  const tableData = reverseArray(companyCards).map((card) => ({
    key: card.cardsBulkOrder_ID,
    status: card.cardsBulkOrder_statusID,
    orderDate: card.cardsBulkOrder_orderDate,
    numOfCards: card.cardsBulkOrder_numOfCards,
  }))

  const columns: ColumnsType<DataType> = [
    {
      title: 'Numer',
      dataIndex: 'key',
    },
    {
      title: 'Liczba kart',
      dataIndex: 'numOfCards',
    },
    {
      title: 'Data złożenia',
      dataIndex: 'orderDate',

      render: (text: string) => <>{generateDateLabel(text)}</>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (text: string) => (
        <StatusBadge status={text} />
      ),
    },
  ]

  return (
    <>
      <div className={styles.addNewCardsButtonWrapper}>
        <CompanyCardsOrdersAdd after={refetch} />
      </div>
      <div className={styles.tableWrapper}>
        {companyCards && companyCards.length > 0 ? (
          <>
            <Divider>Zamówienia</Divider>
            <Table
              pagination={{ pageSize: 10, position: ['bottomCenter'] }}
              columns={columns}
              dataSource={tableData}
            />
          </>
        ) : (
          <Result
            icon={<InfoCircleTwoTone twoToneColor={'#99BA75'} />}
            title="Brak historii zamówień"
          />
        )}
      </div>
    </>
  )
}
