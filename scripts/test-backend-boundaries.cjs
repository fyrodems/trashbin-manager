const assert = require('node:assert/strict')
const { test } = require('node:test')
const { PrismaClient } = require('../server/node_modules/@prisma/client')
const { selectedUserData } = require('../server/dist/src/services/official/selectedUser.js')
const { cardApplications, dumpsterApplications, addressApplications, personalApplications, newUsers } = require('../server/dist/src/services/official/applications.js')
const { applicationArchive } = require('../server/dist/src/services/official/archive.js')
const { linkedIds, complete } = require('../server/dist/src/services/official/scope.js')
const { withReadBudget, chargeQuery, chargeResult } = require('../server/dist/src/api/readBudget.js')
const { runtimeDatabaseUrl } = require('../server/dist/src/api/runtimeDatabaseUrl.js')

test('legacy links and complete snapshots are bounded and deduplicated', () => {
  assert.deepEqual(linkedIds('1;2;1;0;nope;1e3;-1;2147483648'), [1, 2])
  assert.throws(() => linkedIds(Array.from({length: 101}, (_, i) => i + 1).join(';')), /Relation limit/)
  assert.throws(() => complete(Array(101)), /Relation limit/)
  assert.equal(complete(Array(100)).length, 100)
})

test('request query/row budgets are isolated and count nested records', async () => {
  await Promise.all([
    withReadBudget(async () => {
      for (let i = 0; i < 64; i++) chargeQuery()
      assert.throws(chargeQuery, /query budget/)
      await Promise.resolve()
      assert.throws(chargeQuery, /query budget/)
    }),
    withReadBudget(async () => {
      chargeQuery()
      chargeResult([{ nested: Array(11999) }])
      assert.throws(() => chargeResult([{}]), /row budget/)
    }),
  ])
  withReadBudget(() => chargeQuery())
})

if (process.env.BACKEND_DB_TEST === 'true') {
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(process.env.DATABASE_URL).hostname), 'requires isolated local DB')
  const prisma = new PrismaClient()
  const actor = role => ({ users_ID: role, users_typeID: role })
  const rollback = Symbol('rollback')
  test('selected resident, applications and ownership boundaries on PostgreSQL', async () => {
    try {
      await prisma.$transaction(async tx => {
        const sample = await tx.users.findUniqueOrThrow({ where: { users_ID: 4 } })
        const address = await tx.users_Address.findFirstOrThrow({ where: { usersAddress_userID: 4 } })
        await tx.users.create({ data: { ...sample, users_ID: 404, users_login: 'stage6-other@demo.invalid', users_identificationNumber: 'STAGE6-OTHER', users_statusID: 3 } })
        await tx.users_Address.create({ data: { ...address, usersAddress_ID: 404, usersAddress_userID: 404, usersAddress_communityID: 2 } })
        await tx.cards_Applications.create({ data: { cardsApplications_ID: 404, cardsApplications_dateAdded: new Date(), cardsApplications_typeID: 16, cardsApplications_userID: 404, cardsApplications_statusID: 9, cardsApplications_dumpstersIDs: '4' } })
        await tx.cards_Applications.create({ data: { cardsApplications_ID: 405, cardsApplications_dateAdded: new Date(), cardsApplications_typeID: 16, cardsApplications_userID: 4, cardsApplications_statusID: 9, cardsApplications_dumpstersIDs: '4' } })
        // Mixed-community card is shown with only scoped links.
        await tx.users_Cards.update({ where: { usersCards_ID: 4 }, data: { usersCards_dumpstersIDs: '1;2;4' } })
        const selected = await selectedUserData(tx, actor(5), 4)
        assert.equal(selected.basicInfo.users_ID, 4)
        assert.ok(!('users_password' in selected.basicInfo))
        assert.deepEqual(selected.cards[0].dumpsters.map(d => d.dumpster_ID), [1, 2])
        assert.equal(selected.contracts.userContracts[0].rates.plastic, 1.5)
        for (const role of [5, 6]) {
          await assert.rejects(() => selectedUserData(tx, actor(role), 404), /Unauthorized/)
          const cards = await cardApplications(tx, actor(role))
          assert.deepEqual(cards.map(c => c.cardsApplications_ID), [1])
          assert.ok(cards.every(c => c.user.addresses.every(a => a.usersAddress_communityID === 1)))
          assert.ok(!(await newUsers(tx, actor(role))).some(user => user.users_ID === 404))
        }
        for (const role of [7, 4, 9, 10]) {
          await assert.rejects(() => selectedUserData(tx, actor(role), 4), /Unauthorized/)
          for (const service of [applicationArchive, cardApplications, dumpsterApplications, addressApplications, personalApplications, newUsers]) {
            await assert.rejects(() => service(tx, actor(role)), /Unauthorized/)
          }
        }
        // A pending dumpster application may reference a card only if its
        // applicant owns or rents the card, and its shelter is in scope.
        for (const [id, card, dumpster] of [[901, 4, 1], [902, 9, 1], [903, 4, 4]]) {
          await tx.dumpsters_Applications.create({ data: { dumpstersApplications_ID: id, dumpstersApplications_dateAdded: new Date(), dumpstersApplications_userID: 4, dumpstersApplications_dumpsterID: dumpster, dumpstersApplications_typeID: 16, dumpstersApplications_cardID: card, dumpstersApplications_statusID: 9 } })
        }
        assert.deepEqual((await dumpsterApplications(tx, actor(5))).map(a => a.dumpstersApplications_ID), [901])
        await tx.cards_Applications.updateMany({ where: { cardsApplications_ID: { in: [1, 405] } }, data: { cardsApplications_reviewedBy: 5 } })
        await tx.dumpsters_Applications.updateMany({ where: { dumpstersApplications_ID: { in: [901, 902, 903] } }, data: { dumpstersApplications_reviewedBy: 5 } })
        const archive = await applicationArchive(tx, actor(5))
        assert.deepEqual(archive.cardsApplications.map(a => a.cardsApplications_ID), [1])
        assert.deepEqual(archive.dumpstersApplications.map(a => a.dumpstersApplications_ID), [901])
        // No valid response if a complete relation overflows.
        await tx.users_Address.createMany({ data: Array.from({length: 100}, (_, i) => ({ ...address, usersAddress_ID: 1000+i })) })
        await assert.rejects(() => selectedUserData(tx, actor(5), 4), /Relation limit/)
        const page = await selectedUserData(tx, actor(5), 4, { addressLimit: 2, addressOffset: 1 })
        assert.deepEqual(page.addressInfo.map(a => a.usersAddress_ID), [1000, 1001])
        await assert.rejects(() => selectedUserData(tx, actor(5), 4, { addressOffset: 1 }), /Invalid address pagination/)
        throw rollback
      }, { timeout: 20000 })
      assert.fail('test fixtures must roll back')
    } catch (error) {
      if (error !== rollback) throw error
    }
  })
  test('database rejects cross-community contract, other-owner address and ambiguous rates', async () => {
    const contract = await prisma.dumpster_Contract.findFirstOrThrow()
    await assert.rejects(() => prisma.dumpster_Contract.create({ data: { ...contract, dumpsterContract_ID: 901, dumpsterContract_number: 'STAGE6-INVALID', dumpsterContract_communityID: 2 } }), /Foreign key constraint/i)
    const address = await prisma.users_Address.findFirstOrThrow({ where: { usersAddress_userID: 4 } })
    await assert.rejects(() => prisma.address_Applications.create({ data: {
      addressApplications_ID: 901, addressApplications_dateAdded: new Date(), addressApplications_typeID: 16,
      addressApplications_userID: 9, addressApplications_statusID: 9, addressApplications_street: 'Synthetic',
      addressApplications_houseNumber: '1', addressApplications_postCode: '00-000',
      addressApplications_addressTypeID: address.usersAddress_typeID, addressApplications_communityID: 1,
      addressApplications_city: 'Synthetic', addressApplications_addressID: address.usersAddress_ID,
    } }), /Foreign key constraint/i)
    const rate = await prisma.rate.findFirstOrThrow({ where: { rate_userContractID: 1 } })
    for (const ids of [{ rate_userContractID: null, rate_dumpsterContractID: null }, { rate_userContractID: 1, rate_dumpsterContractID: 1 }]) {
      await assert.rejects(() => prisma.rate.create({ data: { ...rate, ...ids, rate_ID: 901 } }), /Rate_exactly_one_contract_check|check constraint/i)
    }
  })
  test('PostgreSQL actually cancels long statements using runtime connection options', async () => {
    const runtime = new PrismaClient({ datasourceUrl: runtimeDatabaseUrl() })
    try {
      const start = Date.now()
      await assert.rejects(() => runtime.$queryRaw`SELECT 1 FROM pg_sleep(5)`, /statement timeout|canceling statement/i)
      assert.ok(Date.now() - start < 5000)
    } finally { await runtime.$disconnect() }
  })
  test.after(() => prisma.$disconnect())
}
