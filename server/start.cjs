const path = require('node:path')
require('tsconfig-paths').register({
  baseUrl: path.join(__dirname, 'dist'),
  paths: { '@/*': ['src/*'] },
})
require('./dist/src/api/index.js')
