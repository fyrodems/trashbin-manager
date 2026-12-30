import { ApolloServer } from '@apollo/server'
import { schema } from './schema'
import { demoGraphQLErrorLog } from './demoTelemetry'

export const server = new ApolloServer({
  schema,
  plugins: process.env.DEMO_MODE === 'true' ? [demoGraphQLErrorLog] : [],
  includeStacktraceInErrorResponses: false,
  introspection: process.env.NODE_ENV !== 'production' && process.env.SANDBOX_POC !== 'true',
  persistedQueries: false,
  allowBatchedHttpRequests: false,
})
