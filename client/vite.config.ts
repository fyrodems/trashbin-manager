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
  build: {
    manifest: true,
    rollupOptions: { output: { manualChunks(id) {
      // React is shared by every route and stable across feature releases.
      if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-runtime'
    } } },
  },
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  server: {
    proxy: {
      '/graphql': 'http://localhost:4000',
      '/api': 'http://localhost:4000',
    },
  },
})
