import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  schema: '../server/src/schema.graphql',
  documents: ['src/**/*.{ts,tsx}', '!src/gql/gql.ts', '!src/gql/graphql.ts', '!src/gql/fragment-masking.ts'],
  generates: {
    './src/gql/': { preset: 'client' },
  },
  ignoreNoDocuments: false,
}
export default config
