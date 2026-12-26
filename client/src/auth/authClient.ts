import { client } from '@/graphql/client'

export async function logout() {
  const response = await fetch('/api/auth/logout', { method: 'POST' })
  if (!response.ok) throw new Error('Nie udało się wylogować')
  await client.resetStore()
}
