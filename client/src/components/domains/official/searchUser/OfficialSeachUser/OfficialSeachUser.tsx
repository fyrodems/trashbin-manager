import { Alert, Result, Space } from 'antd'
import { ActionButton as Button } from '@/components/ui/ActionButton'
import { useEffect, useState } from 'react'
import { useQuery } from '@apollo/client'
import { OfficialSearchUserList } from '../OfficialSeachUserList/OfficialSeachUserList'
import styles from './OfficialSearchUser.module.scss'
import { graphql } from '@/gql'
import { Input } from 'antd'

const officialFindUserQuery = graphql(`
  query OfficialUserGets($props: OfficialUserInfoGetQueryProps!) {
    official {
      users {
        get {
          result(props: $props) {
            users_ID
            users_login
            users_name
            users_identificationNumber
            users_phoneNumber
            users_statusID
          }
        }
      }
    }
  }
`)

export const OfficialSearchUser: React.FC = () => {
  const pageSize = 25
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    if (input.trim() === search) return
    const timer = setTimeout(() => { setSearch(input.trim()); setOffset(0) }, 350)
    return () => clearTimeout(timer)
  }, [input, search])
  const { data, loading: queryLoading, error } = useQuery(officialFindUserQuery, {
    fetchPolicy: 'no-cache',
    variables: { props: { users_name: search, limit: pageSize, offset } },
  })
  const loading = queryLoading || input.trim() !== search
  const usersList = (loading || error ? [] : data?.official?.users?.get?.result ?? []).map(user => {
    const [first, ...rest] = user.users_name.split(' ')
    return { ...user, users_name: [...rest, first].join(' ') }
  })

  return (
    <>
      <div className={styles.inputWrapper}>
        <Input aria-label="Wyszukaj mieszkańca" placeholder="Wyszukaj..." value={input} onChange={event => setInput(event.target.value)} />
      </div>
      {error && <Alert type="error" message="Nie udało się pobrać mieszkańców." />}
      {!error && !loading && usersList.length === 0 && (
        <Result icon={<></>} title="Brak użytkowników spełniających kryteria wyszukiwania" />
      )}
      {!error && <OfficialSearchUserList loading={loading} usersList={usersList} />}
      <Space>
        <Button disabled={loading || offset === 0} disabledReason={loading ? "Trwa pobieranie wyników." : "To pierwsza strona wyników."} onClick={() => setOffset(Math.max(0, offset - pageSize))}>Poprzednia</Button>
        <span>Strona {offset / pageSize + 1}</span>
        <Button disabled={loading || !!error || usersList.length < pageSize || offset + pageSize > 10000} disabledReason={loading ? "Trwa pobieranie wyników." : error ? "Najpierw ponów wyszukiwanie." : "Brak kolejnej dostępnej strony wyników."} onClick={() => setOffset(offset + pageSize)}>Następna</Button>
      </Space>
    </>
  )
}
