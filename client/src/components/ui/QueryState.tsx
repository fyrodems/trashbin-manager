import { Alert, Button, Result, Spin } from 'antd'

export function LoadingState() {
  return <div role="status" aria-label="Ładowanie danych"><Spin size="large" /></div>
}

export function ErrorState({ retry }: { retry?: () => Promise<unknown> }) {
  return <Alert type="error" showIcon message="Nie udało się pobrać danych." action={retry && <Button onClick={() => void retry().catch(() => undefined)}>Ponów</Button>} />
}

export function EmptyState({ title = 'Brak danych' }: { title?: string }) {
  return <Result status="info" title={title} />
}

export function QueryState({ loading, error, empty = 'Brak danych', retry }: {
  loading?: boolean; error?: unknown; empty?: string; retry?: () => Promise<unknown>
}) {
  if (loading) return <LoadingState />
  if (error) return <ErrorState retry={retry} />
  return <EmptyState title={empty} />
}
