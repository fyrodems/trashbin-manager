import { useQuery } from '@apollo/client'
import { CompanyOccupantsPanel } from '../../occupants/CompanyOccupantsPanel/CompanyOccupantsPanel'
import { graphql } from '@/gql'
import { QueryState } from '@/components/domains/common/QueryState'

const findOccupantsQuery = graphql(`
  query CompanyOccupantsGets {
    company {
      occupants {
        get {
          users_ID
          users_login
          users_name
          users_identificationNumber
          users_phoneNumber
          users_statusID
          connection_ID
          addresses {
            usersAddress_ID
            usersAddress_userID
            usersAddress_street
            usersAddress_houseNumber
            usersAddress_apartamentNumber
            usersAddress_postCode
            usersAddress_city
            usersAddress_typeID
            usersAddress_communityID
            usersAddress_statusID
          }
        }
      }
    }
  }
`)

export const CompanyOccupantsView = () => {
  const { data, refetch, loading, error } = useQuery(findOccupantsQuery, { fetchPolicy: 'no-cache', notifyOnNetworkStatusChange: true })
  if (loading || error) return <QueryState loading={loading} error={error} retry={refetch} />
  const occupants =
    data?.company?.occupants?.get?.filter(
      (occupant): occupant is NonNullable<typeof occupant> => occupant != null
    ) ?? []

  return <CompanyOccupantsPanel occupants={occupants} refetch={refetch} />
}
