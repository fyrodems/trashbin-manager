import type { ApolloServerPlugin } from '@apollo/server'
import type { Context } from './context'

/** GraphQL execution failures can have HTTP 200. Only emit fixed counters. */
export function graphqlErrorCounts(errors: readonly { extensions?: { code?: unknown } }[]) {
  const counts = { denied: 0, invalid: 0, internal: 0 }
  for (const error of errors) {
    switch (error.extensions?.code) {
      case 'FORBIDDEN':
      case 'UNAUTHENTICATED':
        counts.denied++
        break
      case 'BAD_USER_INPUT':
      case 'GRAPHQL_PARSE_FAILED':
      case 'GRAPHQL_VALIDATION_FAILED':
      case 'OPERATION_RESOLUTION_FAILURE':
        counts.invalid++
        break
      default:
        counts.internal++
    }
  }
  return counts
}

export const demoGraphQLErrorLog: ApolloServerPlugin<Context> = {
  async requestDidStart() {
    return {
      async didEncounterErrors({ errors }) {
        console.log(JSON.stringify({ event: 'demo_graphql_errors', ...graphqlErrorCounts(errors) }))
      },
    }
  },
}
