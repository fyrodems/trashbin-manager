import { QueryState } from '@/components/domains/common/QueryState'
import { useQuery } from '@apollo/client'
import { UserPanelCards } from '../../cards/UserPanelCards/UserPanelCards'
import styles from './UserCardsView.module.scss'
import { graphql } from '@/gql'

const userDataQuery = graphql(`
  query CurrentUser1 {
    user {
      info {
        get {
          userType
          basicInfo {
            users_ID
          }
          cards {
            usersCards_ID
            usersCards_statusID
            usersCards_number
            usersCards_rentedToUserID
            dumpsters {
              dumpster_ID
              dumpster_name
              dumpster_city
              dumpster_street
              dumpster_houseNumbers
            }
          }
        }
      }
    }
  }
`)

export const UserCardsView: React.FC = () => {
  const { data, refetch, loading, error } = useQuery(userDataQuery, { notifyOnNetworkStatusChange: true, fetchPolicy: 'no-cache' })
  if (loading || error) return <QueryState loading={loading} error={error} retry={refetch} />
  const userData = data?.user?.info?.get
  if (!userData) return <QueryState />
  return <div className={styles.section}><UserPanelCards userData={userData} refetch={refetch} /></div>
}
