import { Alert, Button, Result, Spin } from 'antd'

export function QueryState({ loading, error, empty = 'Brak danych', retry }: {
  loading?: boolean; error?: unknown; empty?: string; retry?: () => Promise<unknown>
}) {
  if (loading) return <div role="status" aria-label="Ładowanie danych"><Spin size="large" /></div>
  if (error) return <Alert type="error" showIcon message="Nie udało się pobrać danych." action={retry && <Button onClick={() => void retry().catch(() => undefined)}>Ponów</Button>} />
  return <Result status="info" title={empty} />
}
