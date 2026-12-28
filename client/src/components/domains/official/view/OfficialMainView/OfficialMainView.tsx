import { QueryState } from '@/components/domains/common/QueryState'
import { Input as AntInput } from 'antd'
import { DataSection } from '@/components/ui/DataSection'
import { useEffect, useState } from 'react'
import { useQuery } from '@apollo/client'
import { OfficialApplicationCards } from '../../applications/OfficialApplicationCards/OfficialApplicationCards'
import { OfficialApplicationDeleteAddress } from '../../applications/OfficialApplicationDeleteAddress/OfficialApplicationDeleteAddress'
import { OfficialApplicationDumpsterAdd } from '../../applications/OfficialApplicationDumpsterAdd/OfficialApplicationDumpsterAdd'
import { OfficialApplicationEditAddress } from '../../applications/OfficialApplicationEditAddressForm/OfficialApplicationEditAddressForm'
import { OfficialApplicationEditPersonalData } from '../../applications/OfficialApplicationEditPersonalData/OfficialApplicationEditPersonalData'
import { OfficialApplicationNewAddress } from '../../applications/OfficialApplicationNewAddress/OfficialApplicationNewAddress'
import { OfficialApplicationNewUsers } from '../../applications/OfficialApplicationNewUsers/OfficialApplicationNewUsers'
import styles from './OfficialMainView.module.scss'
import {
  officialApplicationNewUsersQuery,
  officialApplicationEditUserInfoQuery,
  officialApplicationCardsQuery,
  officialApplicationDumpsterAddQuery,
  officialApplicationAddressQuery,
} from './applicationsQueries'
import { ActionType } from '@/types/ActionType'

export const OfficialView: React.FC = () => {
  const [selected, setSelected] = useState('1')
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSearch(input.trim()), 350)
    return () => clearTimeout(timer)
  }, [input])
  const options = { variables: { props: { users_data: search || undefined } }, notifyOnNetworkStatusChange: true, fetchPolicy: 'no-cache' as const }
  const users = useQuery(officialApplicationNewUsersQuery, options)
  const personal = useQuery(officialApplicationEditUserInfoQuery, options)
  const cards = useQuery(officialApplicationCardsQuery, options)
  const dumpsters = useQuery(officialApplicationDumpsterAddQuery, options)
  const addresses = useQuery(officialApplicationAddressQuery, options)
  const pending = input.trim() !== search
  const items = [
    tab('1', 'Nowi użytkownicy', users, users.data?.official?.applications?.newUser?.get?.length, <OfficialApplicationNewUsers data={users.data} refetch={users.refetch} />),
    tab('2', 'Dane personalne', personal, personal.data?.official?.applications?.userInfo?.get?.filter(a => a.personalDataApplications_typeID === ActionType.EDIT_PERSONAL_DATA).length, <OfficialApplicationEditPersonalData data={personal.data} refetch={personal.refetch} />),
    tab('3', 'Nowe karty', cards, cards.data?.official?.applications?.cards?.get?.length, <OfficialApplicationCards data={cards.data} refetch={cards.refetch} />),
    tab('4', 'Dostęp do altan', dumpsters, dumpsters.data?.official?.applications?.dumpsters?.get?.filter(a => a.dumpstersApplications_typeID === ActionType.ADD_DUMPSTER_TO_THE_CARD).length, <OfficialApplicationDumpsterAdd data={dumpsters.data} refetch={dumpsters.refetch} />),
    ...([
      ['5', 'Nowe adresy', ActionType.ADD_ADRESS, OfficialApplicationNewAddress],
      ['6', 'Zmiany adresów', ActionType.EDIT_ADRESS, OfficialApplicationEditAddress],
      ['7', 'Usuwanie adresów', ActionType.REMOVE_ADRESS, OfficialApplicationDeleteAddress],
    ] as const).map(([key, title, type, Component]) => tab(key, title, addresses, addresses.data?.official?.applications?.addressInfo?.get?.filter(a => a.addressApplications_typeID === type).length, <Component data={addresses.data} refetch={addresses.refetch} />)),
  ]
  function tab(key: string, title: string, query: { loading: boolean; error?: unknown; refetch: () => Promise<unknown> }, count: number | undefined, children: React.ReactNode) {
    const loading = pending || query.loading
    return { key, label: title + (!loading && !query.error && count ? ` (${count})` : ''), children: loading || query.error || count === undefined ? <QueryState loading={loading} error={query.error ?? (count === undefined && !loading ? new Error('Missing result') : undefined)} retry={query.refetch} /> : <div key={search}>{children}</div> }
  }
  const current = items.find(item => item.key === selected)
  return (
    <DataSection title="Zmiany oczekujące na potwierdzenie">
      <div className={styles.filters}>
        <label>
          Kategoria wniosków
          <select value={selected} onChange={event => setSelected(event.target.value)}>
            {items.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Szukaj wniosków
          <AntInput aria-label="Szukaj wniosków" placeholder="Szukaj" value={input} onChange={event => setInput(event.target.value)} />
        </label>
      </div>
      {current?.children}
    </DataSection>
  )
}
