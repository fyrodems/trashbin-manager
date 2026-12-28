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
    const existing = await tx.users.findMany({ select: { users_ID: true, users_login: true, users_typeID: true, users_statusID: true, users_identificationNumber: true } })
    if (existing.some(u => {
      const id = u.users_ID, role = u.users_typeID
      const publicIdentity = roles.some(([r]) => id === r && role === r && u.users_login === `role-${r}@demo.invalid` && u.users_identificationNumber === `DEMO-${r}` && u.users_statusID === 1)
      const reserved = (role === 4 && id >= 10001 && id <= 10125) || (role === 9 && id >= 11001 && id <= 11012) || (role === 10 && id >= 12001 && id <= 12008) || (role === 5 && id >= 12501 && id <= 12505)
      return !publicIdentity && !(reserved && u.users_login === `fixture-${role}-${id}@demo.invalid` && u.users_identificationNumber === `DEMO-FIXTURE-${id}` && [1,2,3].includes(u.users_statusID))
    })) {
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
    queue('community', { community_ID: 2, community_name: 'Gmina Niebieska', community_description: 'Druga fikcyjna gmina do testów zakresu uprawnień', community_municipalityID: 1, community_voivodeshipID: 1 })
    for (const [role, name] of roles) {
      queue('users', { users_ID: role, users_login: `role-${role}@demo.invalid`, users_password: randomBytes(32).toString('hex'), users_typeID: role, users_statusID: 1, users_identificationNumber: `DEMO-${role}`, users_name: name, ...(role === 4 ? { users_PINnumber: 'DEMO-NOT-A-REAL-PIN' } : {}) })
      queue('users_Address', { usersAddress_ID: role, usersAddress_userID: role, usersAddress_street: 'Demonstracyjna', usersAddress_houseNumber: String(role), usersAddress_postCode: '00-000', usersAddress_city: 'Gmina Zielona', usersAddress_typeID: role >= 9 ? 25 : 3, usersAddress_communityID: 1, usersAddress_statusID: 24 })
    }
    for (const [id, name] of [[1, 'Altana Parkowa'], [2, 'Altana Leśna'], [3, 'Altana Gminna'], [4, 'Altana w drugiej gminie']]) {
      queue('dumpster', { dumpster_ID: id, dumpster_name: name, dumpster_description: 'Demonstracyjna altana śmietnikowa', dumpster_street: 'Demonstracyjna', dumpster_city: id === 4 ? 'Gmina Niebieska' : 'Gmina Zielona', dumpster_postCode: '00-000', dumpster_communityID: id === 4 ? 2 : 1, dumpster_houseNumbers: String(id), dumpster_hasError: false, dumpster_statusID: 27 })
      for (let type = 11; type <= 15; type++) {
        queue('dumpster_Bin', { dumpsterBin_ID: id*100+type, dumpsterBin_dumpsterID: id, dumpsterBin_typeID: type, dumpsterBin_isFull: type === 15 && id === 2 })
      }
      // Two company-owned shelters and a municipal shelter in each of two communities.
      if (id <= 2) queue('dumpster_Owners', { dumpsterOwners_ID: id, dumpsterOwners_ownerID: id === 1 ? 9 : 10, dumpsterOwners_dumpsterID: id, dumpsterOwners_statusID: 17 })
    }
    for (const role of [4, 9, 10]) {
      queue('users_Cards', { usersCards_ID: role, usersCards_userID: role, usersCards_statusID: 4, usersCards_number: `DEMO-${role}`, usersCards_typeID: 26, usersCards_dumpstersIDs: '1;2', ...(role === 4 ? { usersCards_numberPIN: 'DEMO-NOT-A-REAL-PIN' } : {}), ...(role === 10 ? { usersCards_rentedToUserID: 4 } : {}) })
      for (let i=0; i<20; i++) {
        const date = new Date(Date.now() - i*86400000)
        queue('garbage', { garbage_ID: role*100+i, garbage_usersID: role, garbage_dumpsterID: role === 10 ? 2 : 1, garbage_typeID: 11+i%5, garbage_weight: 1+i%7/2, garbage_date: date, garbage_cardID: role })
      }
    }
    // Representative synthetic contracts make the resident dashboard and read-scope tests meaningful.
    const contractFrom = new Date('2025-01-01T00:00:00Z')
    const contractTo = new Date('2035-12-31T00:00:00Z')
    queue('users_Contract', { usersContract_ID: 1, usersContract_userID: 4, usersContract_number: 'DEMO-MIESZKANIEC-1', usersContract_dateFrom: contractFrom, usersContract_dateTo: contractTo, usersContract_statusID: 15, usersContract_communityID: 1 })
    queue('dumpster_Contract', { dumpsterContract_ID: 1, dumpsterContract_dumpsterID: 2, dumpsterContract_number: 'DEMO-SPOLDZIELNIA-1', dumpsterContract_dateFrom: contractFrom, dumpsterContract_dateTo: contractTo, dumpsterContract_statusID: 15, dumpsterContract_communityID: 1 })
    for (let type = 11; type <= 15; type++) {
      queue('rate', { rate_ID: type, rate_value: (type - 10) / 2, rate_userContractID: 1, rate_typeID: type, rate_statusID: 13 })
      queue('rate', { rate_ID: 100 + type, rate_value: (type - 10) / 4, rate_dumpsterContractID: 1, rate_typeID: type, rate_statusID: 13 })
    }
    queue('housingAssociation_Occupant', { housingAssociationOccupant_ID: 1, housingAssociationOccupant_occupantID: 4, housingAssociationOccupant_associationID: 10, housingAssociationOccupant_statusID: 22 })
    queue('cardsBulk_Order', { cardsBulkOrder_ID: 1, cardsBulkOrder_userID: 9, cardsBulkOrder_numOfCards: 12, cardsBulkOrder_statusID: 19, cardsBulkOrder_orderDate: new Date() })
    queue('cards_Applications', { cardsApplications_ID: 1, cardsApplications_dateAdded: new Date(), cardsApplications_typeID: 16, cardsApplications_userID: 4, cardsApplications_statusID: 9, cardsApplications_dumpstersIDs: '1' })
    for (const [model, data] of batches) {
      await tx[model].createMany({ data, skipDuplicates: true })
    }
    // Repair only the original synthetic fixtures created by older demo seeds.
    // Previously they used user status 1 instead of their domain-specific active status.
    await tx.dumpster_Owners.updateMany({
      where: {
        dumpsterOwners_statusID: 1,
        OR: [
          { dumpsterOwners_ID: 1, dumpsterOwners_ownerID: 9, dumpsterOwners_dumpsterID: 1 },
          { dumpsterOwners_ID: 2, dumpsterOwners_ownerID: 10, dumpsterOwners_dumpsterID: 2 },
        ],
      },
      data: { dumpsterOwners_statusID: 17 },
    })
    await tx.housingAssociation_Occupant.updateMany({
      where: {
        housingAssociationOccupant_ID: 1,
        housingAssociationOccupant_occupantID: 4,
        housingAssociationOccupant_associationID: 10,
        housingAssociationOccupant_statusID: 1,
      },
      data: { housingAssociationOccupant_statusID: 22 },
    })
    const seeded = await tx.users.count({ where: { users_login: { in: roles.map(([r]) => `role-${r}@demo.invalid`) } } })
    if (seeded !== roles.length) throw new Error('Demo users could not all be seeded')
    console.log(`Seeded ${seeded} demo roles`)
  }, { timeout: 120000 })
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => prisma.$disconnect())
