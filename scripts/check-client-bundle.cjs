const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const dist = path.resolve(process.argv[2] || path.join(__dirname, '../client/dist'))
const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'))
const entries = Object.keys(manifest).filter(key => manifest[key].isEntry)
assert.equal(entries.length, 1, 'Expected one browser entry')
function closure(roots) {
  const files = new Set(), visited = new Set()
  function visit(key) {
    if (visited.has(key)) return
    visited.add(key)
    const item = manifest[key]
    assert.ok(item, `Missing manifest import ${key}`)
    if (item.file.endsWith('.js')) files.add(item.file)
    for (const dependency of item.imports || []) visit(dependency)
  }
  roots.forEach(visit)
  return files
}
function metrics(files) {
  let raw = 0, gzip = 0, largest = 0
  for (const file of files) {
    const bytes = fs.readFileSync(path.join(dist, file))
    raw += bytes.length; gzip += zlib.gzipSync(bytes).length; largest = Math.max(largest, bytes.length)
  }
  return { raw, gzip, largest, chunks: files.size }
}
const entry = closure(entries)
const initial = metrics(entry)
const all = metrics(new Set(Object.values(manifest).map(i => i.file).filter(f => f.endsWith('.js'))))
const route = suffix => Object.keys(manifest).find(key => key.endsWith(suffix))
const shell = route('/AppLayout.tsx') || route('/AppLayout/index.ts')
const initialRoutes = ['Root/index.ts', 'LoginView/index.ts', 'UserMainView/index.ts', 'OfficialMainView/index.ts', 'CompanyMainView/CompanyMainView.tsx', 'AdminView/index.ts']
const routes = Object.fromEntries(initialRoutes.map(suffix => {
  const key = route(suffix) || route(suffix.replace('/index.ts', '/' + suffix.split('/')[0] + '.tsx')) || (suffix === 'LoginView/index.ts' && Object.keys(manifest).find(k => manifest[k].dynamicImports?.some(dep => dep.endsWith('/LocalLoginView.tsx'))))
  // Route imports can point to an index barrel or component; report actual emitted closure.
  return [suffix, key ? metrics(closure([...entries, ...(shell && !suffix.startsWith('Root/') && !suffix.startsWith('LoginView/') ? [shell] : []), key])) : null]
}))
console.log(JSON.stringify({ initial, all, routes }, null, 2))
if (process.env.BUNDLE_REPORT_ONLY !== '1') {
  assert.ok(initial.raw <= 700_000, `Initial static JavaScript budget exceeded: ${initial.raw}`)
  assert.ok(initial.largest <= 500_000, `Initial chunk budget exceeded: ${initial.largest}`)
  assert.ok(initial.gzip <= 175_000, `Initial compressed JavaScript budget exceeded: ${initial.gzip}`)
  assert.ok(all.chunks > initial.chunks, 'Expected deferred route chunks')
  assert.ok(Object.values(routes).every(Boolean), 'Expected all measured route chunks')
  const routeBudgets = { 'Root/index.ts': 600_000, 'LoginView/index.ts': 650_000, 'UserMainView/index.ts': 1_320_000, 'OfficialMainView/index.ts': 1_230_000, 'CompanyMainView/CompanyMainView.tsx': 1_250_000, 'AdminView/index.ts': 1_500_000 }
  for (const [name, budget] of Object.entries(routeBudgets)) assert.ok(routes[name].raw <= budget, `${name} static closure exceeded: ${routes[name].raw} > ${budget}`)
}
