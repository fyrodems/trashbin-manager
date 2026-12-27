import { client } from '@/graphql/client'
import { isApolloError } from '@apollo/client'

export async function logout() {
  const response = await fetch('/api/auth/logout', { method: 'POST' })
  if (!response.ok) throw new Error('Nie udało się wylogować')
  try {
    // Reset clears cached identity and refetches active queries. With the
    // cookie gone, authorization errors on those protected reads are expected.
    await client.resetStore()
  } catch (error) {
    if (!(error instanceof Error && isApolloError(error) &&
      !error.networkError && error.graphQLErrors.length > 0 &&
      error.graphQLErrors.every(e => e.extensions?.code === 'FORBIDDEN'))) {
      throw error
    }
  }
}
