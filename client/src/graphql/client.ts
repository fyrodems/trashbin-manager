import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, Observable } from '@apollo/client'
import { getOperationAST } from 'graphql'
import { writesAllowed } from '@/auth/demoMode'

// Presentation-level defense in depth: no legacy write reaches HTTP until
// discovery explicitly confirms local non-demo. The server remains authoritative.
const readOnlyLink = new ApolloLink((operation, forward) => {
  if (getOperationAST(operation.query, operation.operationName)?.operation !== 'query' && !writesAllowed()) {
    return new Observable(observer => observer.error(new Error('Tryb tylko do odczytu')))
  }
  return forward(operation)
})
export const client = new ApolloClient({
  link: readOnlyLink.concat(new HttpLink({ uri: '/graphql', credentials: 'same-origin' })),
  cache: new InMemoryCache(),
  defaultOptions: { watchQuery: { errorPolicy: 'none', notifyOnNetworkStatusChange: true } },
})
