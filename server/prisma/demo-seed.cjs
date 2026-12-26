require('dotenv/config')
const { PrismaClient } = require('@prisma/client')
const { randomBytes } = require('node:crypto')
const prisma = new PrismaClient()
const types = require('./seed/data/type')
const statuses = require('./seed/data/status')
const roles = [[4, 'Demo – Mieszkaniec'], [5, 'Demo – Urzędnik'], [6, 'Demo – Superurzędnik'], [7, 'Demo – Administrator'], [9, 'Demo – Firma'], [10, 'Demo – Spółdzielnia']]
async function main() {
  if (process.env.DEMO_MODE !== 'true') throw new Error('Refusing to seed outside DEMO_MODE')
  await prisma.$transaction(async tx => {
    const existing = await tx.users.findMany({ select: { users_login: true } })
    if (existing.some(u => !roles.some(([r]) => u.users_login === `role-${r}@demo.invalid`))) {
      throw new Error('Refusing to seed a database containing non-demo users')
    }
    // Group inserts by model to keep foreign-key order and avoid one WAN round trip per row.
    const batches = new Map()
    const queue = (model, data) => {
      if (!batches.has(model)) batches.set(model, [])
      batches.get(model).push(data)
    }
    for (const data of types) queue('type', data)
    for (const data of statuses) queue('status', data)
    queue('voivodeship', { voivodeship_ID: 1, voivodeship_name: 'Region demonstracyjny', voivodeship_description: 'Fikcyjne dane' })
    queue('municipality', { municipality_ID: 1, municipality_name: 'Powiat demonstracyjny', municipality_description: 'Fikcyjne dane', municipality_voivodeshipID: 1 })
    queue('community', { community_ID: 1, community_name: 'Gmina Zielona', community_description: 'Fikcyjna gmina', community_municipalityID: 1, community_voivodeshipID: 1 })
    for (const [role, name] of roles) {
      queue('users', { users_ID: role, users_login: `role-${role}@demo.invalid`, users_password: randomBytes(32).toString('hex'), users_typeID: role, users_statusID: 1, users_identificationNumber: `DEMO-${role}`, users_name: name })
      queue('users_Address', { usersAddress_ID: role, usersAddress_userID: role, usersAddress_street: 'Demonstracyjna', usersAddress_houseNumber: String(role), usersAddress_postCode: '00-000', usersAddress_city: 'Gmina Zielona', usersAddress_typeID: role >= 9 ? 25 : 3, usersAddress_communityID: 1, usersAddress_statusID: 24 })
    }
    for (const [id, name] of [[1, 'Altana Parkowa'], [2, 'Altana Leśna']]) {
      queue('dumpster', { dumpster_ID: id, dumpster_name: name, dumpster_description: 'Demonstracyjna altana śmietnikowa', dumpster_street: 'Demonstracyjna', dumpster_city: 'Gmina Zielona', dumpster_postCode: '00-000', dumpster_communityID: 1, dumpster_houseNumbers: String(id), dumpster_hasError: false, dumpster_statusID: 27 })
      for (let type = 11; type <= 15; type++) {
        queue('dumpster_Bin', { dumpsterBin_ID: id*100+type, dumpsterBin_dumpsterID: id, dumpsterBin_typeID: type, dumpsterBin_isFull: type === 15 && id === 2 })
      }
      queue('dumpster_Owners', { dumpsterOwners_ID: id, dumpsterOwners_ownerID: id === 1 ? 9 : 10, dumpsterOwners_dumpsterID: id, dumpsterOwners_statusID: 1 })
    }
    for (const role of [4, 9, 10]) {
      queue('users_Cards', { usersCards_ID: role, usersCards_userID: role, usersCards_statusID: 4, usersCards_number: `DEMO-${role}`, usersCards_typeID: 26, usersCards_dumpstersIDs: '1;2', ...(role === 10 ? { usersCards_rentedToUserID: 4 } : {}) })
      for (let i=0; i<20; i++) {
        const date = new Date(Date.now() - i*86400000)
        queue('garbage', { garbage_ID: role*100+i, garbage_usersID: role, garbage_dumpsterID: role === 10 ? 2 : 1, garbage_typeID: 11+i%5, garbage_weight: 1+i%7/2, garbage_date: date, garbage_cardID: role })
      }
    }
    queue('housingAssociation_Occupant', { housingAssociationOccupant_ID: 1, housingAssociationOccupant_occupantID: 4, housingAssociationOccupant_associationID: 10, housingAssociationOccupant_statusID: 1 })
    queue('cardsBulk_Order', { cardsBulkOrder_ID: 1, cardsBulkOrder_userID: 9, cardsBulkOrder_numOfCards: 12, cardsBulkOrder_statusID: 19, cardsBulkOrder_orderDate: new Date() })
    queue('cards_Applications', { cardsApplications_ID: 1, cardsApplications_dateAdded: new Date(), cardsApplications_typeID: 16, cardsApplications_userID: 4, cardsApplications_statusID: 9, cardsApplications_dumpstersIDs: '1' })
    for (const [model, data] of batches) {
      await tx[model].createMany({ data, skipDuplicates: true })
    }
    const seeded = await tx.users.count({ where: { users_login: { in: roles.map(([r]) => `role-${r}@demo.invalid`) } } })
    if (seeded !== roles.length) throw new Error('Demo users could not all be seeded')
    console.log(`Seeded ${seeded} demo roles`)
  }, { timeout: 120000 })
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => prisma.$disconnect())
