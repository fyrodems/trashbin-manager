// Static audit coverage only; this deliberately does not execute any resolver.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const routes = path.join(root, 'server/src/graphql/routes');
const register = fs.readFileSync(path.join(root, 'docs/WORKFLOWS.md'), 'utf8');
const inventory = register.split('### Exact mutation resolver and UI trace')[1].split('### Read resolver inventory')[0];
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const name = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(name) : [name];
  });
}
const relative = name => path.relative(routes, name).split(path.sep).join('/');
const sources = walk(routes);
test('every mutation source has exactly one audit row with its Nexus leaf', () => {
  const actual = sources.filter(file => /(?:^|\/)mutation\.[^/]+\.ts$/.test(relative(file)));
  const listed = new Map();
  for (const match of inventory.matchAll(/^\| `([^`]+)` \| `([^`]+)` \|/gm)) {
    assert.ok(!listed.has(match[1]), 'duplicate audit row: ' + match[1]);
    listed.set(match[1], match[2]);
  }
  assert.deepEqual([...listed.keys()].sort(), actual.map(relative).sort());
  for (const file of actual) {
    const source = fs.readFileSync(file, 'utf8');
    const type = source.match(/extendType\(\{\s*type:\s*'([^']+)'/)?.[1];
    const leaf = source.slice(source.indexOf('extendType({')).match(/t\.(?:nonNull\.)?(?:field|int|string|boolean)\('([^']+)'/)?.[1];
    assert.ok(type && leaf, 'unrecognized leaf: ' + relative(file));
    assert.equal(listed.get(relative(file)), type + '.' + leaf, relative(file));
  }
});
test('all query resolver source files appear in the read inventory', () => {
  const section = register.split('### Read resolver inventory')[1].split('UI route inventory')[0];
  const actual = sources.filter(file => /(?:^|\/)query\.[^/]+\.ts$/.test(relative(file))).map(relative).sort();
  const listed = [...section.matchAll(/`([^`]*\bquery\.[^/`]+\.ts)`/g)].map(m => m[1]).sort();
  assert.deepEqual(listed, actual);
});
test('duplicate card-order file is explicitly excluded, not silently counted as a registered leaf', () => {
  const orphan = 'company/applications/cards/mutation.cards.add.ts';
  assert.match(inventory.split('\n').find(line => line.includes('`' + orphan + '`')), /ORPHAN/);
  const index = fs.readFileSync(path.join(routes, 'company/applications/cards/index.ts'), 'utf8');
  assert.doesNotMatch(index, /export \* from ['"]\.\/mutation\.cards\.add['"]/);
});
