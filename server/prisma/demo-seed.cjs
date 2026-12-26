require('dotenv/config')
const { PrismaClient } = require('@prisma/client')
const { randomBytes } = require('node:crypto')
const prisma = new PrismaClient()
const types = require('./seed/data/type')
const statuses = require('./seed/data/status')
const roles = [[4, 'Demo – Mieszkaniec'], [5, 'Demo – Urzędnik'], [6, 'Demo – Superurzędnik'], [7, 'Demo – Administrator'], [9, 'Demo – Firma'], [10, 'Demo – Spółdzielnia']]
const upsert = (model, key, data) => model.upsert({ where: { [key]: data[key] }, create: data, update: {} })
async function main() {
  if (process.env.DEMO_MODE !== 'true') throw new Error('Refusing to seed outside DEMO_MODE')
  await prisma.$transaction(async tx => {
    const existing = await tx.users.findMany({ select: { users_login: true } })
    if (existing.some(u => !roles.some(([r]) => u.users_login === `role-${r}@demo.invalid`))) {
      throw new Error('Refusing to seed a database containing non-demo users')
    }
    for (const data of types) await upsert(tx.type, 'type_ID', data)
    for (const data of statuses) await upsert(tx.status, 'status_ID', data)
    await upsert(tx.voivodeship, 'voivodeship_ID', { voivodeship_ID: 1, voivodeship_name: 'Region demonstracyjny', voivodeship_description: 'Fikcyjne dane' })
    await upsert(tx.municipality, 'municipality_ID', { municipality_ID: 1, municipality_name: 'Powiat demonstracyjny', municipality_description: 'Fikcyjne dane', municipality_voivodeshipID: 1 })
    await upsert(tx.community, 'community_ID', { community_ID: 1, community_name: 'Gmina Zielona', community_description: 'Fikcyjna gmina', community_municipalityID: 1, community_voivodeshipID: 1 })
    for (const [role, name] of roles) {
      await upsert(tx.users, 'users_ID', { users_ID: role, users_login: `role-${role}@demo.invalid`, users_password: randomBytes(32).toString('hex'), users_typeID: role, users_statusID: 1, users_identificationNumber: `DEMO-${role}`, users_name: name })
      await upsert(tx.users_Address, 'usersAddress_ID', { usersAddress_ID: role, usersAddress_userID: role, usersAddress_street: 'Demonstracyjna', usersAddress_houseNumber: String(role), usersAddress_postCode: '00-000', usersAddress_city: 'Gmina Zielona', usersAddress_typeID: role >= 9 ? 25 : 3, usersAddress_communityID: 1, usersAddress_statusID: 24 })
    }
    for (const [id, name] of [[1, 'Altana Parkowa'], [2, 'Altana Leśna']]) {
      await upsert(tx.dumpster, 'dumpster_ID', { dumpster_ID: id, dumpster_name: name, dumpster_description: 'Demonstracyjna altana śmietnikowa', dumpster_street: 'Demonstracyjna', dumpster_city: 'Gmina Zielona', dumpster_postCode: '00-000', dumpster_communityID: 1, dumpster_houseNumbers: String(id), dumpster_hasError: false, dumpster_statusID: 27 })
      for (let type = 11; type <= 15; type++) {
        await upsert(tx.dumpster_Bin, 'dumpsterBin_ID', { dumpsterBin_ID: id*100+type, dumpsterBin_dumpsterID: id, dumpsterBin_typeID: type, dumpsterBin_isFull: type === 15 && id === 2 })
      }
      await upsert(tx.dumpster_Owners, 'dumpsterOwners_ID', { dumpsterOwners_ID: id, dumpsterOwners_ownerID: id === 1 ? 9 : 10, dumpsterOwners_dumpsterID: id, dumpsterOwners_statusID: 1 })
    }
    for (const role of [4, 9, 10]) {
      await upsert(tx.users_Cards, 'usersCards_ID', { usersCards_ID: role, usersCards_userID: role, usersCards_statusID: 4, usersCards_number: `DEMO-${role}`, usersCards_typeID: 26, usersCards_dumpstersIDs: '1;2', ...(role === 10 ? { usersCards_rentedToUserID: 4 } : {}) })
      for (let i=0; i<20; i++) {
        const date = new Date(Date.now() - i*86400000)
        await upsert(tx.garbage, 'garbage_ID', { garbage_ID: role*100+i, garbage_usersID: role, garbage_dumpsterID: role === 10 ? 2 : 1, garbage_typeID: 11+i%5, garbage_weight: 1+i%7/2, garbage_date: date, garbage_cardID: role })
      }
    }
    await upsert(tx.housingAssociation_Occupant, 'housingAssociationOccupant_ID', { housingAssociationOccupant_ID: 1, housingAssociationOccupant_occupantID: 4, housingAssociationOccupant_associationID: 10, housingAssociationOccupant_statusID: 1 })
    await upsert(tx.cardsBulk_Order, 'cardsBulkOrder_ID', { cardsBulkOrder_ID: 1, cardsBulkOrder_userID: 9, cardsBulkOrder_numOfCards: 12, cardsBulkOrder_statusID: 19, cardsBulkOrder_orderDate: new Date() })
    await upsert(tx.cards_Applications, 'cardsApplications_ID', { cardsApplications_ID: 1, cardsApplications_dateAdded: new Date(), cardsApplications_typeID: 16, cardsApplications_userID: 4, cardsApplications_statusID: 9, cardsApplications_dumpstersIDs: '1' })
  }, { timeout: 60000 })
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => prisma.$disconnect())
