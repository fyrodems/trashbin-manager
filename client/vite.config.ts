import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { babelOptimizerPlugin } from '@graphql-codegen/client-preset'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react({
    babel: {
      plugins: [[babelOptimizerPlugin, {
        artifactDirectory: resolve(__dirname, 'src/gql'),
        gqlTagName: 'graphql',
      }]],
    },
  })],
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: {
    proxy: {
      '/graphql': 'http://localhost:4000',
      '/api': 'http://localhost:4000',
    },
  },
})
