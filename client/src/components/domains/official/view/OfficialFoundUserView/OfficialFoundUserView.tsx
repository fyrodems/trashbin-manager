import { QueryState } from '@/components/domains/common/QueryState'
import { Divider, Card } from 'antd'
import { useParams } from 'react-router-dom'
import { useQuery } from '@apollo/client'
import { OfficialUserDetails } from '../../foundUser/OfficialUserDetails/OfficialUserDetails'
import { OfficialPanelEditUserCards } from '../../foundUser/cards/OfficialPanelEditUserCards/OfficialPanelEditUserCards'
import styles from './OfficialFoundUserView.module.scss'
import { graphql } from '@/gql'
import { OfficialActivateUser } from '@/components/domains/official/foundUser/OfficialActivateUser/OfficialActivateUser'
import { OfficialPanelAddress } from '@/components/domains/official/foundUser/addresess/OfficialPanelAddress/OfficialPanelAddress'
// import { OfficialEditContractForm } from '@/components/domains/official/OfficialEditContractForm/OfficialEditContractForm'

const officialFindSelectedUserDataQuery = graphql(`
  query OfficialUserGet($props: OfficialSelectedUserDataGetQueryProps!) {
    official {
      user {
        get {
          result(props: $props) {
            userType
            basicInfo {
              users_name
              users_identificationNumber
              users_login
              users_phoneNumber
              users_ID
              users_statusID
            }
            cards {
              usersCards_statusID
              usersCards_ID
              usersCards_number
              usersCards_numberPIN
              dumpsters {
                dumpster_name
                dumpster_city
                dumpster_street
                dumpster_houseNumbers
                dumpster_ID
              }
            }
            addressInfo {
              usersAddress_typeID
              usersAddress_ID
              usersAddress_street
              usersAddress_houseNumber
              usersAddress_apartamentNumber
              usersAddress_postCode
              usersAddress_city
              usersAddress_communityID
            }
            contracts {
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
    }
  }
`)

export const OfficialFoundUserView: React.FC = () => {
  const { id } = useParams()
  const userId = Number(id)
  const valid = Boolean(id && /^\d+$/.test(id) && Number.isSafeInteger(userId) && userId > 0 && userId <= 2147483647)
  const { data, loading, error, refetch } = useQuery(officialFindSelectedUserDataQuery, {
    variables: { props: { users_ID: userId } },
    skip: !valid,
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  })
  const result = data?.official?.user?.get?.result
  if (!valid) return <QueryState empty="Nieprawidłowy identyfikator użytkownika" />
  if (loading || error) return <QueryState loading={loading} error={error} retry={refetch} />
  if (!result || result.basicInfo?.users_ID !== userId) return <QueryState empty="Nie znaleziono takiego użytkownika" />
  const userData = result
  return (
    <div key={userId}>
          <Divider>Dane użytkownika</Divider>
          <Card
            hoverable={false}
            style={{ width: '100%', marginBottom: '3rem' }}
          >
            <OfficialUserDetails userInfoData={userData} refetch={refetch} />
            <Divider />
            <OfficialPanelAddress userInfoData={userData} refetch={refetch} />
          </Card>
          <OfficialPanelEditUserCards
            userInfoData={userData}
            refetch={refetch}
          />
          <div className={styles.statusActions}>
            <OfficialActivateUser userInfoData={userData} refetch={refetch} />
          </div>
    </div>
  )
}
