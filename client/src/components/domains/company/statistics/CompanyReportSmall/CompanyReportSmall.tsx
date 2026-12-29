/* eslint-disable @typescript-eslint/restrict-plus-operands */
import { DataSection } from '@/components/ui/DataSection'
import { StatCard } from '@/components/ui/StatCard'
import { convertWasteMass } from '@/utils/formatters'
import { useQuery } from '@apollo/client'
import { type CompanyData } from '../interfaces'
import styles from './CompanyReportSmall.module.scss'
import { graphql } from '@/gql'
import { useAuth } from '@/auth/authProvider'
import { UserType } from '@/types/UserType'
import { sumWaste } from '@/utils/collection'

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

export function CompanyReportSmall({ allGarbage, garbageLoading }: { allGarbage?: CompanyData; garbageLoading: boolean }) {
  const { user } = useAuth()
  const { data, loading, error } = useQuery(findOccupantsQuery, {
    fetchPolicy: 'no-cache',
    skip: user?.userType !== UserType.HOUSING_ASSOCIATION,
  })
  const occupants =
    data?.company?.occupants?.get?.filter(
      (occupant): occupant is NonNullable<typeof occupant> => occupant != null
    ) ?? []
  const companyCards = user?.cards
  const companyDumpsters = user?.dumpsters
  const companyAddresses = user?.addressInfo

  const mass = allGarbage && convertWasteMass(Object.values(sumWaste(allGarbage)).reduce((sum, value) => sum + value, 0), 'kg')

  return (
    <DataSection title="Zasoby i odczyty">
      <div className={styles.cardWrapper}>
        {user?.userType === UserType.COMPANY ? (
          <StatCard className={styles.card} title="Oddziały firmy" value={companyAddresses?.length} />
        ) : (
          <StatCard className={styles.card} title="Użytkownicy w spółdzielni" value={error ? 'Brak danych' : occupants.length} loading={loading} />
        )}
        <StatCard className={styles.card} title="Posiadane karty dostępu" value={companyCards?.length} />
        <StatCard className={styles.card} title="Posiadane altany śmietnikowe" value={companyDumpsters?.length} />
        <StatCard className={styles.card} title="Masa odpadów · cała historia" value={mass ?? 'Brak danych'} suffix={mass === undefined ? undefined : 'kg'} precision={2} loading={garbageLoading} />
      </div>
    </DataSection>
  )
}
