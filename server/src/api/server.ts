import { ApolloServer } from '@apollo/server'
import { schema } from './schema'

export const server = new ApolloServer({
  schema,
  includeStacktraceInErrorResponses: false,
  introspection: process.env.NODE_ENV !== 'production',
  persistedQueries: false,
  allowBatchedHttpRequests: false,
})
