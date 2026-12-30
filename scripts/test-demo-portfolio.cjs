const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const { PrismaClient } = require('../server/node_modules/@prisma/client')
const { isPublicDemoIdentity, isFixtureIdentity, assertDemoIdentities } = require('../server/dist/src/api/demoIdentity.js')
const { createAccessToken, getUserByAccessToken } = require('../server/dist/src/auth/helpers/accessToken.js')
const { cardApplications, dumpsterApplications, addressApplications, personalApplications, newUsers } = require('../server/dist/src/services/official/applications.js')
const { applicationArchive } = require('../server/dist/src/services/official/archive.js')
const db = require('../server/dist/src/db.js').default
const prisma = new PrismaClient()
assert.equal(process.env.DEMO_MODE, 'true')
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(process.env.DATABASE_URL).hostname), 'requires isolated local DB')
const seed = () => execFileSync(process.execPath, ['prisma/demo-portfolio.cjs'], { cwd: path.resolve(__dirname,'../server'), stdio: 'pipe' })
const counts = {
  users: 156, community: 5, dumpster: 44, dumpster_Bin: 220,
  users_Cards: 219, garbage: 11907, users_Contract: 121, dumpster_Contract: 41,
  rate: 810, housingAssociation_Occupant: 51, cardsBulk_Order: 27,
  cards_Applications: 43, address_Applications: 41, dumpsters_Applications: 41, personalData_Applications: 42,
}
async function fingerprint() {
  const hash = createHash('sha256')
  for (const [model, count] of Object.entries(counts)) {
    const rows = await prisma[model].findMany()
    assert.equal(rows.length, count, model)
    hash.update(JSON.stringify(rows.map(r => JSON.stringify(r)).sort()))
  }
  return hash.digest('hex')
}
async function main() {
  await assertDemoIdentities(prisma) // original six identities still accepted
  seed()
  const before = await fingerprint()
  seed()
  assert.equal(await fingerprint(), before, 'identical records after rerun')
  await assertDemoIdentities(prisma)
  const users = await prisma.users.findMany()
  assert.equal(users.filter(isPublicDemoIdentity).length, 6)
  assert.equal(users.filter(isFixtureIdentity).length, 150)
  const fixture = users.find(u=>u.users_ID===10001)
  assert.equal(await getUserByAccessToken(createAccessToken(fixture), prisma), null, 'even a signed token cannot authenticate a fixture')
  assert.equal(isFixtureIdentity({...fixture, users_login:'real@example.invalid'}), false)
  assert.equal(isPublicDemoIdentity({...fixture, users_login:'role-4@demo.invalid'}), false)
  // Seed refuses unknown users without partial writes.
  const unexpected = {...fixture, users_ID: 9999, users_login:'unexpected@demo.invalid', users_identificationNumber:'UNEXPECTED'}
  await prisma.users.create({data:unexpected})
  try {
    await assert.rejects(() => assertDemoIdentities(prisma), /canonical public identities/)
    assert.throws(seed, /Portfolio seed requires a dedicated canonical demo database/)
  } finally { await prisma.users.delete({where:{users_ID:9999}}) }
  assert.equal(await fingerprint(), before)
  // All reading cards are owned by or rented to the actor, and authorize the shelter.
  const waste = await prisma.garbage.findMany({include:{card:true}})
  for (const role of [4,9,10]) {
    const daily = waste.filter(row => row.garbage_usersID===role && row.garbage_ID>=400000 && row.garbage_ID<402000)
    assert.equal(daily.length,90)
    assert.equal(waste.filter(row => row.garbage_usersID===role && row.garbage_ID>=600000 && row.garbage_ID<611000).length,195)
    assert.equal(new Set(daily.map(row => row.garbage_date.toISOString().slice(0,10))).size,90)
  }
  for(const row of waste) {
    assert.ok(row.card.usersCards_userID===row.garbage_usersID || row.card.usersCards_rentedToUserID===row.garbage_usersID)
    assert.ok(row.card.usersCards_dumpstersIDs.split(';').includes(String(row.garbage_dumpsterID)))
  }
  const actor = {users_ID:5,users_typeID:5}
  for(const service of [cardApplications,dumpsterApplications,addressApplications,personalApplications,newUsers]) {
    const result = await service(db,actor)
    assert.ok(result.length > 0 && result.length <= 100, service.name)
  }
  const archive = await applicationArchive(db,actor)
  for(const rows of Object.values(archive)) assert.ok(rows.length>0 && rows.length<=100)
  console.log('PASS portfolio counts, stable rerun, identity guard, fixture token rejection, relationship integrity and official views')
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await prisma.$disconnect();await db.$disconnect()})
