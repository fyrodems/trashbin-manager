import { randomInt } from 'node:crypto'
import { buildSchema, graphql } from 'graphql'
import type { Prisma, Users } from '@prisma/client'
import { activeCommunities } from '../utils/routeAuth'
import { linkedIds } from '../services/official/scope'

// A separate flat schema: no legacy nested mutations, aliases, batches or arbitrary SQL.
export const commandRoles = {
  REQUEST_CARD: [4],
  CANCEL_CARD: [4],
  REVIEW_CARD: [5, 6],
  BLOCK_CARD: [4, 5, 6],
  REQUEST_NAME: [4],
  CANCEL_NAME: [4],
  REVIEW_NAME: [5, 6],
  REQUEST_SHELTER: [4],
  CANCEL_SHELTER: [4],
  REVIEW_SHELTER: [5, 6],
  REMOVE_SHELTER: [4, 9, 10],
  ADD_SHELTER: [9, 10],
  REQUEST_ADDRESS: [4],
  REQUEST_ADDRESS_EDIT: [4],
  REQUEST_ADDRESS_DELETE: [4],
  CANCEL_ADDRESS: [4],
  REVIEW_ADDRESS: [5, 6],
  ORDER_CARDS: [9, 10],
  REVIEW_ORDER: [7],
  LEND_CARD: [10],
  RETURN_CARD: [10],
  ADD_OCCUPANT: [10],
  REMOVE_OCCUPANT: [10],
  SET_BIN: [5, 6, 7, 9, 10],
  ADD_OWNER: [7],
  EDIT_SHELTER: [7, 9, 10],
  ADD_DUMPSTER: [7],
  ADD_CONTRACT: [5, 6, 9, 10],
  ARCHIVE_CONTRACT: [5, 6, 9, 10],
  SET_RATE: [5, 6, 9, 10],
  UPDATE_ORG_NAME: [9, 10],
  CREATE_RESIDENT: [5, 6],
  CREATE_OFFICIAL: [6, 7],
  BLOCK_OFFICIAL: [6, 7],
  DIRECT_CARD: [5, 6],
  DIRECT_LINK: [5, 6],
  DIRECT_UNLINK: [5, 6],
  DIRECT_ADDRESS_ADD: [5, 6],
  DIRECT_ADDRESS_EDIT: [5, 6],
  DIRECT_ADDRESS_RETIRE: [5, 6],
  ORG_ADDRESS_ADD: [9, 10],
  ORG_ADDRESS_EDIT: [9, 10],
  ORG_ADDRESS_RETIRE: [9, 10],
  EDIT_CONTRACT: [5, 6, 9, 10],
  RETIRE_RATE: [5, 6, 9, 10],
  EDIT_OFFICIAL: [6, 7],
  RESTORE_OFFICIAL: [6, 7],
  UPDATE_CONTACT: [4, 9, 10],
  REVIEW_RESIDENT: [5, 6],
  EDIT_RESIDENT_NAME: [5, 6],
  BLOCK_RESIDENT: [5, 6],
  ADD_RESIDENT_CONTRACT: [5, 6],
  EDIT_RESIDENT_CONTRACT: [5, 6],
  ARCHIVE_RESIDENT_CONTRACT: [5, 6],
  SET_RESIDENT_RATE: [5, 6],
  RETIRE_RESIDENT_RATE: [5, 6],
  RETIRE_OWNER: [7],
  RETIRE_SHELTER: [7],
} as const
export type Command = keyof typeof commandRoles
const schema =
  buildSchema(`enum SandboxCommand { ${Object.keys(commandRoles).join(' ')} }
input SandboxCommandInput { kind: SandboxCommand!, id: Int, targetId: Int, communityId: Int, quantity: Int, text: String, street: String, house: String, typeId: Int, value: Float, accept: Boolean, from: String, to: String }
type SandboxResult { id: Int! }
type Query { available: Boolean! }
type Mutation { sandboxCommand(input: SandboxCommandInput!): SandboxResult! }`)
export const commandDocument =
  'mutation SandboxCommand($input: SandboxCommandInput!) { sandboxCommand(input: $input) { id } }'
type Input = {
  kind: Command
  id?: number
  targetId?: number
  communityId?: number
  quantity?: number
  text?: string
  street?: string
  house?: string
  typeId?: number
  value?: number
  accept?: boolean
  from?: string
  to?: string
}
const fields: Record<Command, string[]> = {
  REQUEST_CARD: ['targetId'],
  CANCEL_CARD: ['id'],
  REVIEW_CARD: ['id', 'accept'],
  BLOCK_CARD: ['id'],
  REQUEST_NAME: ['text'],
  CANCEL_NAME: ['id'],
  REVIEW_NAME: ['id', 'accept'],
  REQUEST_SHELTER: ['id', 'targetId'],
  CANCEL_SHELTER: ['id'],
  REVIEW_SHELTER: ['id', 'accept'],
  REMOVE_SHELTER: ['id', 'targetId'],
  ADD_SHELTER: ['id', 'targetId'],
  REQUEST_ADDRESS: ['communityId', 'street', 'house'],
  REQUEST_ADDRESS_EDIT: ['id', 'street', 'house'],
  REQUEST_ADDRESS_DELETE: ['id'],
  CANCEL_ADDRESS: ['id'],
  REVIEW_ADDRESS: ['id', 'accept'],
  ORDER_CARDS: ['quantity'],
  REVIEW_ORDER: ['id', 'accept'],
  LEND_CARD: ['id', 'targetId'],
  RETURN_CARD: ['id'],
  ADD_OCCUPANT: ['targetId'],
  REMOVE_OCCUPANT: ['targetId'],
  SET_BIN: ['id', 'accept'],
  ADD_OWNER: ['id', 'targetId'],
  EDIT_SHELTER: ['id', 'text'],
  ADD_DUMPSTER: ['communityId', 'text', 'street', 'house'],
  ADD_CONTRACT: ['id', 'from', 'to'],
  ARCHIVE_CONTRACT: ['id'],
  SET_RATE: ['id', 'typeId', 'value'],
  UPDATE_ORG_NAME: ['text'],
  CREATE_RESIDENT: ['communityId', 'text'],
  CREATE_OFFICIAL: ['communityId', 'text'],
  BLOCK_OFFICIAL: ['id'],
  DIRECT_CARD: ['id', 'targetId'],
  DIRECT_LINK: ['id', 'targetId'],
  DIRECT_UNLINK: ['id', 'targetId'],
  DIRECT_ADDRESS_ADD: ['targetId', 'communityId', 'street', 'house'],
  DIRECT_ADDRESS_EDIT: ['id', 'street', 'house'],
  DIRECT_ADDRESS_RETIRE: ['id'],
  ORG_ADDRESS_ADD: ['communityId', 'street', 'house'],
  ORG_ADDRESS_EDIT: ['id', 'street', 'house'],
  ORG_ADDRESS_RETIRE: ['id'],
  EDIT_CONTRACT: ['id', 'from', 'to'],
  RETIRE_RATE: ['id'],
  EDIT_OFFICIAL: ['id', 'text'],
  RESTORE_OFFICIAL: ['id'],
  UPDATE_CONTACT: ['text'],
  REVIEW_RESIDENT: ['id', 'accept'],
  EDIT_RESIDENT_NAME: ['id', 'text'],
  BLOCK_RESIDENT: ['id'],
  ADD_RESIDENT_CONTRACT: ['id', 'communityId', 'from', 'to'],
  EDIT_RESIDENT_CONTRACT: ['id', 'from', 'to'],
  ARCHIVE_RESIDENT_CONTRACT: ['id'],
  SET_RESIDENT_RATE: ['id', 'typeId', 'value'],
  RETIRE_RESIDENT_RATE: ['id'],
  RETIRE_OWNER: ['id'],
  RETIRE_SHELTER: ['id'],
}
const bad = (): never => {
  throw new Error('Rejected command')
}
function ensure(value: unknown): asserts value {
  if (!value) bad()
}
const id = (v: unknown) => {
  ensure(
    typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= 2147483647
  )
  return v
}
const str = (v: unknown, max = 80) => {
  ensure(
    typeof v === 'string' &&
      v === v.trim() &&
      v.length > 0 &&
      v.length <= max &&
      /^[\p{L}\p{N} .–-]+$/u.test(v)
  )
  return v
}
const demoName = (v: unknown) => {
  let s = str(v)
  ensure(s.startsWith('Demo '))
  return s
}
const bool = (v: unknown) => {
  ensure(typeof v === 'boolean')
  return v
}
const newId = () => randomInt(100000000, 2000000000)
const canonical = [4, 5, 6, 7, 9, 10]
const date = (v: unknown) => {
  ensure(typeof v === 'string' && /^20[2-4]\d-\d\d-\d\d$/.test(v))
  let d = new Date(v + 'T00:00:00Z')
  ensure(!isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === v)
  return d
}
const permissions = (i: Input, actor: Users) => {
  ensure(
    Object.prototype.hasOwnProperty.call(commandRoles, i.kind) &&
      (commandRoles[i.kind] as readonly number[]).includes(actor.users_typeID)
  )
  const allowed = fields[i.kind]
  ensure(
    Object.keys(i).every((k) => k === 'kind' || allowed.includes(k)) &&
      allowed.every(
        (k) =>
          Object.prototype.hasOwnProperty.call(i, k) &&
          i[k as keyof Input] != null
      )
  )
}
export function capabilities(role: number | null) {
  return Object.entries(commandRoles)
    .filter(
      ([, roles]) =>
        role !== null && (roles as readonly number[]).includes(role)
    )
    .map(([key]) => key)
}
export async function executeCommand(
  tx: Prisma.TransactionClient,
  actor: Users,
  input: unknown
) {
  const result = await graphql({
    schema,
    source: commandDocument,
    variableValues: { input },
    rootValue: {
      sandboxCommand: async ({ input: i }: { input: Input }) => {
        permissions(i, actor)
        return { id: await dispatch(tx, actor, i) }
      },
    },
  })
  // GraphQL catches resolver errors. Throw again to enforce rollback of the whole DB transaction.
  if (result.errors?.length || !result.data?.sandboxCommand) bad()
  return result.data!.sandboxCommand as { id: number }
}
async function dispatch(
  db: Prisma.TransactionClient,
  a: Users,
  i: Input
): Promise<number> {
  const actor = a.users_ID,
    r = a.users_typeID,
    org = [9, 10].includes(r),
    municipal = [5, 6].includes(r),
    communities = await activeCommunities(db, actor),
    now = new Date()
  const inScope = (c: number) => ensure(communities.includes(c))
  const resident = async (u: number) => {
    let x = await db.users.findFirst({
      where: { users_ID: u, users_typeID: 4, users_statusID: 1 },
    })
    ensure(x)
    return x
  }
  const within = async (u: number) => {
    let ids = await activeCommunities(db, u)
    ensure(ids.length > 0 && ids.every((c) => communities.includes(c)))
    return ids
  }
  const shelter = async (d: number) => {
    let x = await db.dumpster.findFirst({
      where: { dumpster_ID: d, dumpster_statusID: 27 },
    })
    ensure(x)
    return x
  }
  const managed = async (d: number) => {
    let s = await shelter(d)
    if (org)
      ensure(
        await db.dumpster_Owners.findFirst({
          where: {
            dumpsterOwners_dumpsterID: d,
            dumpsterOwners_ownerID: actor,
            dumpsterOwners_statusID: 17,
          },
        })
      )
    else if (municipal) inScope(s.dumpster_communityID)
    return s
  }
  const card = async (c: number, u: number) => {
    let x = await db.users_Cards.findFirst({
      where: {
        usersCards_ID: c,
        usersCards_userID: u,
        usersCards_statusID: 4,
        usersCards_rentedToUserID: null,
      },
    })
    ensure(x)
    return x
  }
  const review = (yes: boolean) => (yes ? 10 : 11)
  const addCard = async (u: number, links: string) => {
    let x = newId()
    await db.users_Cards.create({
      data: {
        usersCards_ID: x,
        usersCards_userID: u,
        usersCards_statusID: 4,
        usersCards_number: `DEMO-CARD-${x}`,
        usersCards_typeID: 26,
        usersCards_dumpstersIDs: links,
      },
    })
    return x
  }
  const eligible = async (u: number, d: number) => {
    let s = await shelter(d)
    ensure((await activeCommunities(db, u)).includes(s.dumpster_communityID))
    return s
  }
  // Direct address changes retain history and cannot change the actor's authorization anchor.
  const directAddress = async () => {
    const adding = i.kind.endsWith('_ADD'),
      retiring = i.kind.endsWith('_RETIRE')
    const old = adding
      ? null
      : await db.users_Address.findFirst({
          where: { usersAddress_ID: id(i.id), usersAddress_statusID: 24 },
        })
    if (!adding) ensure(old)
    const u = org ? actor : adding ? id(i.targetId) : old!.usersAddress_userID
    if (!org) {
      await resident(u)
      await within(u)
    }
    if (old) ensure(old.usersAddress_userID === u && old.usersAddress_ID !== u)
    const c = old?.usersAddress_communityID ?? id(i.communityId)
    if (org) ensure(communities.includes(c))
    else inScope(c)
    // Never remove the last active address in a community, to preserve existing access eligibility.
    if (retiring)
      ensure(
        (await db.users_Address.count({
          where: {
            usersAddress_userID: u,
            usersAddress_statusID: 24,
            usersAddress_communityID: c,
            usersAddress_ID: { not: old!.usersAddress_ID },
          },
        })) > 0
      )
    const g = await db.community.findUnique({ where: { community_ID: c } })
    ensure(g)
    const street = retiring ? old!.usersAddress_street : demoName(i.street)
    const house = retiring ? old!.usersAddress_houseNumber : str(i.house, 12)
    const type = old?.usersAddress_typeID ?? (org ? 25 : 3)
    ensure(org ? [24, 25].includes(type) : [2, 3].includes(type))
    if (!retiring)
      ensure(
        !(await db.users_Address.findFirst({
          where: {
            usersAddress_userID: u,
            usersAddress_statusID: 24,
            usersAddress_communityID: c,
            usersAddress_street: street,
            usersAddress_houseNumber: house,
            ...(old ? { usersAddress_ID: { not: old.usersAddress_ID } } : {}),
          },
        }))
      )
    // Do not silently override an outstanding resident application touching the old address.
    if (old)
      ensure(
        !(await db.address_Applications.findFirst({
          where: {
            addressApplications_addressID: old.usersAddress_ID,
            addressApplications_statusID: 9,
          },
        }))
      )
    if (old)
      await db.users_Address.update({
        where: { usersAddress_ID: old.usersAddress_ID },
        data: { usersAddress_statusID: 26 },
      })
    const k = retiring ? old!.usersAddress_ID : newId()
    if (!retiring)
      await db.users_Address.create({
        data: {
          usersAddress_ID: k,
          usersAddress_userID: u,
          usersAddress_street: street,
          usersAddress_houseNumber: house,
          usersAddress_postCode: '00-000',
          usersAddress_city: g.community_name,
          usersAddress_typeID: type,
          usersAddress_communityID: c,
          usersAddress_statusID: 24,
        },
      })
    await db.address_Applications.create({
      data: {
        addressApplications_ID: newId(),
        addressApplications_userID: u,
        addressApplications_typeID: adding ? 17 : retiring ? 18 : 19,
        addressApplications_statusID: 10,
        addressApplications_dateAdded: now,
        addressApplications_dateReviewed: now,
        addressApplications_reviewedBy: org ? null : actor,
        addressApplications_street: street,
        addressApplications_houseNumber: house,
        addressApplications_postCode: '00-000',
        addressApplications_city: g.community_name,
        addressApplications_addressTypeID: type,
        addressApplications_communityID: c,
        addressApplications_addressID: old?.usersAddress_ID ?? k,
      },
    })
    return k
  }
  const cancelResidentRequests = async (u: number) => {
    ensure(
      !(await db.address_Applications.findFirst({
        where: {
          addressApplications_userID: u,
          addressApplications_statusID: 9,
          addressApplications_communityID: { notIn: communities },
        },
      }))
    )
    ensure(
      !(await db.dumpsters_Applications.findFirst({
        where: {
          dumpstersApplications_userID: u,
          dumpstersApplications_statusID: 9,
          dumpster: { dumpster_communityID: { notIn: communities } },
        },
      }))
    )
    const pending = await db.cards_Applications.findMany({
      where: { cardsApplications_userID: u, cardsApplications_statusID: 9 },
      take: 101,
    })
    ensure(pending.length <= 100)
    for (const application of pending)
      for (const d of linkedIds(application.cardsApplications_dumpstersIDs))
        inScope((await shelter(d)).dumpster_communityID)

    await db.cards_Applications.updateMany({
      where: { cardsApplications_userID: u, cardsApplications_statusID: 9 },
      data: {
        cardsApplications_statusID: 12,
        cardsApplications_dateReviewed: now,
      },
    })
    await db.address_Applications.updateMany({
      where: { addressApplications_userID: u, addressApplications_statusID: 9 },
      data: {
        addressApplications_statusID: 12,
        addressApplications_dateReviewed: now,
      },
    })
    await db.dumpsters_Applications.updateMany({
      where: {
        dumpstersApplications_userID: u,
        dumpstersApplications_statusID: 9,
      },
      data: {
        dumpstersApplications_statusID: 12,
        dumpstersApplications_dateReviewed: now,
      },
    })
    await db.personalData_Applications.updateMany({
      where: {
        personalDataApplications_userID: u,
        personalDataApplications_statusID: 9,
      },
      data: {
        personalDataApplications_statusID: 12,
        personalDataApplications_dateReviewed: now,
      },
    })
  }
  const residentContract = async (k: number) => {
    const x = await db.users_Contract.findFirst({
      where: { usersContract_ID: k, usersContract_statusID: 15 },
    })
    ensure(x)
    await resident(x.usersContract_userID)
    const cs = await within(x.usersContract_userID)
    ensure(cs.includes(x.usersContract_communityID))
    inScope(x.usersContract_communityID)
    return x
  }
  const containsLink = (d: number) => [
    { equals: String(d) },
    { startsWith: `${d};` },
    { endsWith: `;${d}` },
    { contains: `;${d};` },
  ]
  const removeCardLinks = async (d: number, owner?: number) => {
    const cards = await db.users_Cards.findMany({
      where: {
        usersCards_statusID: 4,
        ...(owner === undefined ? {} : { usersCards_userID: owner }),
        OR: containsLink(d).map((m) => ({ usersCards_dumpstersIDs: m })),
      },
      take: 101,
    })
    ensure(cards.length <= 100)
    for (const c of cards) {
      const links = linkedIds(c.usersCards_dumpstersIDs)
      ensure(links.includes(d))
      const kept = links.filter((x) => x !== d)
      await db.users_Cards.update({
        where: { usersCards_ID: c.usersCards_ID },
        data: {
          usersCards_dumpstersIDs: kept.join(';'),
          ...(kept.length ? {} : { usersCards_rentedToUserID: null }),
        },
      })
    }
  }
  switch (i.kind) {
    case 'REVIEW_RESIDENT': {
      const u = id(i.id)
      ensure(!canonical.includes(u))
      const x = await db.users.findFirst({
        where: { users_ID: u, users_typeID: 4, users_statusID: 3 },
        include: {
          UsersAddress: { where: { usersAddress_statusID: { in: [24, 25] } } },
        },
      })
      ensure(
        x &&
          x.UsersAddress.length > 0 &&
          x.UsersAddress.every((a) =>
            communities.includes(a.usersAddress_communityID)
          )
      )
      const accept = bool(i.accept)
      if (!accept) {
        // Pending registration is not allowed to own active relationships; inconsistent historical data is rejected for review rather than partly deactivated.
        ensure(
          !(await db.users_Cards.findFirst({
            where: {
              usersCards_statusID: 4,
              OR: [{ usersCards_userID: u }, { usersCards_rentedToUserID: u }],
            },
          }))
        )
        ensure(
          !(await db.users_Contract.findFirst({
            where: { usersContract_userID: u, usersContract_statusID: 15 },
          }))
        )
        ensure(
          !(await db.housingAssociation_Occupant.findFirst({
            where: {
              housingAssociationOccupant_occupantID: u,
              housingAssociationOccupant_statusID: 22,
            },
          }))
        )
        await cancelResidentRequests(u)
      }
      await db.users_Address.updateMany({
        where: {
          usersAddress_userID: u,
          usersAddress_statusID: { in: [24, 25] },
        },
        data: { usersAddress_statusID: accept ? 24 : 26 },
      })
      await db.users.update({
        where: { users_ID: u },
        data: { users_statusID: accept ? 1 : 2 },
      })
      return u
    }
    case 'EDIT_RESIDENT_NAME': {
      const u = id(i.id)
      ensure(!canonical.includes(u))
      await resident(u)
      await within(u)
      ensure(
        !(await db.personalData_Applications.findFirst({
          where: {
            personalDataApplications_userID: u,
            personalDataApplications_statusID: 9,
          },
        }))
      )
      const name = demoName(i.text)
      await db.users.update({
        where: { users_ID: u },
        data: { users_name: name },
      })
      await db.personalData_Applications.create({
        data: {
          personalDataApplications_ID: newId(),
          personalDataApplications_dateAdded: now,
          personalDataApplications_dateReviewed: now,
          personalDataApplications_userID: u,
          personalDataApplications_reviewedBy: actor,
          personalDataApplications_statusID: 10,
          personalDataApplications_typeID: 21,
          personalDataApplications_name: name,
        },
      })
      return u
    }
    case 'BLOCK_RESIDENT': {
      const u = id(i.id)
      ensure(!canonical.includes(u))
      await resident(u)
      await within(u)
      const cards = await db.users_Cards.findMany({
        where: {
          usersCards_statusID: 4,
          OR: [{ usersCards_userID: u }, { usersCards_rentedToUserID: u }],
        },
        take: 101,
      })
      ensure(cards.length <= 100)
      for (const c of cards)
        for (const d of linkedIds(c.usersCards_dumpstersIDs))
          inScope((await shelter(d)).dumpster_communityID)
      await db.users_Cards.updateMany({
        where: { usersCards_userID: u, usersCards_statusID: 4 },
        data: { usersCards_statusID: 5, usersCards_rentedToUserID: null },
      })
      await db.users_Cards.updateMany({
        where: { usersCards_rentedToUserID: u, usersCards_statusID: 4 },
        data: { usersCards_rentedToUserID: null },
      })
      await db.housingAssociation_Occupant.updateMany({
        where: {
          housingAssociationOccupant_occupantID: u,
          housingAssociationOccupant_statusID: 22,
        },
        data: { housingAssociationOccupant_statusID: 23 },
      })
      await cancelResidentRequests(u)
      await db.users.update({
        where: { users_ID: u },
        data: { users_statusID: 2 },
      })
      return u
    }
    case 'ADD_RESIDENT_CONTRACT':
    case 'EDIT_RESIDENT_CONTRACT': {
      const adding = i.kind === 'ADD_RESIDENT_CONTRACT',
        old = adding ? null : await residentContract(id(i.id))
      const u = old?.usersContract_userID ?? id(i.id),
        c = old?.usersContract_communityID ?? id(i.communityId)
      await resident(u)
      ensure((await within(u)).includes(c))
      inScope(c)
      const from = date(i.from),
        to = date(i.to)
      ensure(from < to)
      ensure(
        !(await db.users_Contract.findFirst({
          where: {
            usersContract_userID: u,
            usersContract_communityID: c,
            usersContract_statusID: 15,
            usersContract_dateFrom: { lte: to },
            usersContract_dateTo: { gte: from },
            ...(old ? { usersContract_ID: { not: old.usersContract_ID } } : {}),
          },
        }))
      )
      if (old) {
        await db.users_Contract.update({
          where: { usersContract_ID: old.usersContract_ID },
          data: { usersContract_dateFrom: from, usersContract_dateTo: to },
        })
        return old.usersContract_ID
      }
      const k = newId()
      await db.users_Contract.create({
        data: {
          usersContract_ID: k,
          usersContract_userID: u,
          usersContract_communityID: c,
          usersContract_statusID: 15,
          usersContract_number: `DEMO-RUM-${k}`,
          usersContract_dateFrom: from,
          usersContract_dateTo: to,
        },
      })
      return k
    }
    case 'ARCHIVE_RESIDENT_CONTRACT':
    case 'SET_RESIDENT_RATE': {
      const k = id(i.id)
      await residentContract(k)
      if (i.kind === 'ARCHIVE_RESIDENT_CONTRACT') {
        await db.rate.updateMany({
          where: { rate_userContractID: k, rate_statusID: 13 },
          data: { rate_statusID: 14 },
        })
        await db.users_Contract.update({
          where: { usersContract_ID: k },
          data: { usersContract_statusID: 16 },
        })
        return k
      }
      const t = id(i.typeId),
        v = i.value
      ensure(
        [11, 12, 13, 14, 15].includes(t) &&
          typeof v === 'number' &&
          Number.isFinite(v) &&
          v >= 0 &&
          v <= 1000
      )
      await db.rate.updateMany({
        where: { rate_userContractID: k, rate_typeID: t, rate_statusID: 13 },
        data: { rate_statusID: 14 },
      })
      const rate = newId()
      await db.rate.create({
        data: {
          rate_ID: rate,
          rate_userContractID: k,
          rate_typeID: t,
          rate_value: v,
          rate_statusID: 13,
        },
      })
      return rate
    }
    case 'RETIRE_RESIDENT_RATE': {
      const k = id(i.id),
        x = await db.rate.findFirst({
          where: {
            rate_ID: k,
            rate_statusID: 13,
            rate_userContractID: { not: null },
            rate_dumpsterContractID: null,
          },
        })
      ensure(x?.rate_userContractID)
      await residentContract(x.rate_userContractID)
      await db.rate.update({
        where: { rate_ID: k },
        data: { rate_statusID: 14 },
      })
      return k
    }
    case 'RETIRE_OWNER': {
      const k = id(i.id),
        x = await db.dumpster_Owners.findFirst({
          where: { dumpsterOwners_ID: k, dumpsterOwners_statusID: 17 },
          include: { owner: true },
        })
      ensure(x && [9, 10].includes(x.owner.users_typeID))
      await shelter(x.dumpsterOwners_dumpsterID)
      await removeCardLinks(
        x.dumpsterOwners_dumpsterID,
        x.dumpsterOwners_ownerID
      )
      await db.dumpster_Owners.update({
        where: { dumpsterOwners_ID: k },
        data: { dumpsterOwners_statusID: 18 },
      })
      return k
    }
    case 'RETIRE_SHELTER': {
      const d = id(i.id)
      await shelter(d)
      await removeCardLinks(d)
      const contracts = await db.dumpster_Contract.findMany({
        where: {
          dumpsterContract_dumpsterID: d,
          dumpsterContract_statusID: 15,
        },
        select: { dumpsterContract_ID: true },
        take: 101,
      })
      ensure(contracts.length <= 100)
      await db.rate.updateMany({
        where: {
          rate_dumpsterContractID: {
            in: contracts.map((c) => c.dumpsterContract_ID),
          },
          rate_statusID: 13,
        },
        data: { rate_statusID: 14 },
      })
      await db.dumpster_Contract.updateMany({
        where: {
          dumpsterContract_dumpsterID: d,
          dumpsterContract_statusID: 15,
        },
        data: { dumpsterContract_statusID: 16 },
      })
      await db.dumpster_Owners.updateMany({
        where: { dumpsterOwners_dumpsterID: d, dumpsterOwners_statusID: 17 },
        data: { dumpsterOwners_statusID: 18 },
      })
      await db.dumpsters_Applications.updateMany({
        where: {
          dumpstersApplications_dumpsterID: d,
          dumpstersApplications_statusID: 9,
        },
        data: {
          dumpstersApplications_statusID: 12,
          dumpstersApplications_dateReviewed: now,
        },
      })
      await db.cards_Applications.updateMany({
        where: {
          cardsApplications_statusID: 9,
          OR: containsLink(d).map((m) => ({
            cardsApplications_dumpstersIDs: m,
          })),
        },
        data: {
          cardsApplications_statusID: 12,
          cardsApplications_dateReviewed: now,
        },
      })
      await db.dumpster.update({
        where: { dumpster_ID: d },
        data: { dumpster_statusID: 28 },
      })
      return d
    }

    case 'DIRECT_ADDRESS_ADD':
    case 'DIRECT_ADDRESS_EDIT':
    case 'DIRECT_ADDRESS_RETIRE':
    case 'ORG_ADDRESS_ADD':
    case 'ORG_ADDRESS_EDIT':
    case 'ORG_ADDRESS_RETIRE':
      return directAddress()
    case 'DIRECT_CARD': {
      const u = id(i.id),
        d = id(i.targetId)
      await resident(u)
      await within(u)
      inScope((await eligible(u, d)).dumpster_communityID)
      return addCard(u, String(d))
    }
    case 'DIRECT_LINK':
    case 'DIRECT_UNLINK': {
      const c = id(i.id),
        d = id(i.targetId),
        x = await db.users_Cards.findUnique({ where: { usersCards_ID: c } })
      ensure(x)
      const u = x.usersCards_userID
      await resident(u)
      await within(u)
      await card(c, u)
      inScope((await eligible(u, d)).dumpster_communityID)
      let links = linkedIds(x.usersCards_dumpstersIDs)
      for (const existing of links)
        inScope((await shelter(existing)).dumpster_communityID)
      ensure(
        i.kind === 'DIRECT_LINK'
          ? !links.includes(d) && links.length < 20
          : links.includes(d)
      )
      links =
        i.kind === 'DIRECT_LINK' ? [...links, d] : links.filter((v) => v !== d)
      await db.users_Cards.update({
        where: { usersCards_ID: c },
        data: { usersCards_dumpstersIDs: links.join(';') },
      })
      return c
    }
    case 'UPDATE_CONTACT': {
      // A deliberately non-dialable synthetic phone; identity/login remains immutable.
      ensure(typeof i.text === 'string' && /^000[0-9]{6}$/.test(i.text))
      await db.users.update({
        where: { users_ID: actor },
        data: { users_phoneNumber: i.text },
      })
      return actor
    }
    case 'RETIRE_RATE': {
      const k = id(i.id),
        x = await db.rate.findFirst({
          where: {
            rate_ID: k,
            rate_statusID: 13,
            rate_dumpsterContractID: { not: null },
          },
        })
      ensure(x?.rate_dumpsterContractID)
      const contract = await db.dumpster_Contract.findFirst({
        where: {
          dumpsterContract_ID: x.rate_dumpsterContractID,
          dumpsterContract_statusID: 15,
        },
      })
      ensure(contract)
      await managed(contract.dumpsterContract_dumpsterID)
      await db.rate.update({
        where: { rate_ID: k },
        data: { rate_statusID: 14 },
      })
      return k
    }
    case 'EDIT_CONTRACT': {
      const k = id(i.id),
        x = await db.dumpster_Contract.findFirst({
          where: { dumpsterContract_ID: k, dumpsterContract_statusID: 15 },
        })
      ensure(x)
      await managed(x.dumpsterContract_dumpsterID)
      const from = date(i.from),
        to = date(i.to)
      ensure(from < to)
      ensure(
        !(await db.dumpster_Contract.findFirst({
          where: {
            dumpsterContract_ID: { not: k },
            dumpsterContract_dumpsterID: x.dumpsterContract_dumpsterID,
            dumpsterContract_statusID: 15,
            dumpsterContract_dateFrom: { lte: to },
            dumpsterContract_dateTo: { gte: from },
          },
        }))
      )
      await db.dumpster_Contract.update({
        where: { dumpsterContract_ID: k },
        data: { dumpsterContract_dateFrom: from, dumpsterContract_dateTo: to },
      })
      return k
    }
    case 'EDIT_OFFICIAL':
    case 'RESTORE_OFFICIAL': {
      const k = id(i.id)
      ensure(!canonical.includes(k))
      const restoring = i.kind === 'RESTORE_OFFICIAL'
      const target = await db.users.findFirst({
        where: {
          users_ID: k,
          users_typeID: r === 7 ? 6 : 5,
          users_statusID: restoring ? 2 : 1,
        },
        include: { UsersAddress: true },
      })
      ensure(target)
      if (restoring) {
        // Only a single unambiguous previously retired scope address can be restored.
        ensure(
          target.UsersAddress.length === 1 &&
            target.UsersAddress[0].usersAddress_statusID === 26
        )
        const address = target.UsersAddress[0]
        if (r !== 7) inScope(address.usersAddress_communityID)
        await db.users_Address.update({
          where: { usersAddress_ID: address.usersAddress_ID },
          data: { usersAddress_statusID: 24 },
        })
        await db.users.update({
          where: { users_ID: k },
          data: { users_statusID: 1 },
        })
      } else {
        if (r !== 7) await within(k)
        await db.users.update({
          where: { users_ID: k },
          data: { users_name: demoName(i.text) },
        })
      }
      return k
    }

    case 'REQUEST_CARD': {
      let d = id(i.targetId)
      await eligible(actor, d)
      ensure(
        !(await db.cards_Applications.findFirst({
          where: {
            cardsApplications_userID: actor,
            cardsApplications_statusID: 9,
            cardsApplications_dumpstersIDs: String(d),
          },
        }))
      )
      let k = newId()
      await db.cards_Applications.create({
        data: {
          cardsApplications_ID: k,
          cardsApplications_dateAdded: now,
          cardsApplications_typeID: 16,
          cardsApplications_userID: actor,
          cardsApplications_statusID: 9,
          cardsApplications_dumpstersIDs: String(d),
        },
      })
      return k
    }
    case 'CANCEL_CARD':
    case 'REVIEW_CARD': {
      let k = id(i.id),
        x = await db.cards_Applications.findFirst({
          where: {
            cardsApplications_ID: k,
            cardsApplications_statusID: 9,
            cardsApplications_typeID: 16,
          },
        })
      ensure(x)
      let u = x.cardsApplications_userID,
        cancel = i.kind === 'CANCEL_CARD'
      if (cancel) ensure(u === actor)
      else {
        await resident(u)
        let links = linkedIds(x.cardsApplications_dumpstersIDs)
        ensure(links.length > 0)
        for (let d of links)
          inScope((await eligible(u, d)).dumpster_communityID)
        if (bool(i.accept)) await addCard(u, links.join(';'))
      }
      await db.cards_Applications.update({
        where: { cardsApplications_ID: k },
        data: {
          cardsApplications_statusID: cancel ? 12 : review(bool(i.accept)),
          cardsApplications_dateReviewed: now,
          ...(!cancel ? { cardsApplications_reviewedBy: actor } : {}),
        },
      })
      return k
    }
    case 'BLOCK_CARD': {
      let k = id(i.id),
        x = await db.users_Cards.findUnique({ where: { usersCards_ID: k } })
      ensure(x)
      await card(k, x.usersCards_userID)
      if (r === 4) ensure(x.usersCards_userID === actor)
      else {
        await resident(x.usersCards_userID)
        await within(x.usersCards_userID)
        for (let d of linkedIds(x.usersCards_dumpstersIDs))
          inScope((await shelter(d)).dumpster_communityID)
      }
      await db.users_Cards.update({
        where: { usersCards_ID: k },
        data: { usersCards_statusID: 5 },
      })
      await db.dumpsters_Applications.updateMany({
        where: {
          dumpstersApplications_cardID: k,
          dumpstersApplications_statusID: 9,
        },
        data: {
          dumpstersApplications_statusID: 12,
          dumpstersApplications_dateReviewed: now,
        },
      })
      return k
    }
    case 'REQUEST_NAME': {
      let name = demoName(i.text)
      ensure(
        !(await db.personalData_Applications.findFirst({
          where: {
            personalDataApplications_userID: actor,
            personalDataApplications_statusID: 9,
          },
        }))
      )
      let k = newId()
      await db.personalData_Applications.create({
        data: {
          personalDataApplications_ID: k,
          personalDataApplications_dateAdded: now,
          personalDataApplications_typeID: 21,
          personalDataApplications_userID: actor,
          personalDataApplications_statusID: 9,
          personalDataApplications_name: name,
        },
      })
      return k
    }
    case 'CANCEL_NAME':
    case 'REVIEW_NAME': {
      let k = id(i.id),
        x = await db.personalData_Applications.findFirst({
          where: {
            personalDataApplications_ID: k,
            personalDataApplications_statusID: 9,
            personalDataApplications_typeID: 21,
          },
        })
      ensure(x)
      let u = x.personalDataApplications_userID,
        cancel = i.kind === 'CANCEL_NAME'
      if (cancel) ensure(actor === u)
      else {
        await resident(u)
        await within(u)
        if (bool(i.accept))
          await db.users.update({
            where: { users_ID: u },
            data: { users_name: demoName(x.personalDataApplications_name) },
          })
      }
      await db.personalData_Applications.update({
        where: { personalDataApplications_ID: k },
        data: {
          personalDataApplications_statusID: cancel
            ? 12
            : review(bool(i.accept)),
          personalDataApplications_dateReviewed: now,
          ...(!cancel ? { personalDataApplications_reviewedBy: actor } : {}),
        },
      })
      return k
    }
    case 'REQUEST_SHELTER': {
      let c = id(i.id),
        d = id(i.targetId),
        x = await card(c, actor)
      await eligible(actor, d)
      ensure(!linkedIds(x.usersCards_dumpstersIDs).includes(d))
      ensure(
        !(await db.dumpsters_Applications.findFirst({
          where: {
            dumpstersApplications_cardID: c,
            dumpstersApplications_dumpsterID: d,
            dumpstersApplications_statusID: 9,
          },
        }))
      )
      let k = newId()
      await db.dumpsters_Applications.create({
        data: {
          dumpstersApplications_ID: k,
          dumpstersApplications_dateAdded: now,
          dumpstersApplications_userID: actor,
          dumpstersApplications_dumpsterID: d,
          dumpstersApplications_typeID: 20,
          dumpstersApplications_cardID: c,
          dumpstersApplications_statusID: 9,
        },
      })
      return k
    }
    case 'CANCEL_SHELTER':
    case 'REVIEW_SHELTER': {
      let k = id(i.id),
        x = await db.dumpsters_Applications.findFirst({
          where: {
            dumpstersApplications_ID: k,
            dumpstersApplications_statusID: 9,
            dumpstersApplications_typeID: 20,
          },
        })
      ensure(x)
      let u = x.dumpstersApplications_userID,
        cancel = i.kind === 'CANCEL_SHELTER'
      if (cancel) ensure(actor === u)
      else {
        await resident(u)
        let s = await eligible(u, x.dumpstersApplications_dumpsterID)
        inScope(s.dumpster_communityID)
        let c = await card(x.dumpstersApplications_cardID, u)
        if (bool(i.accept)) {
          let links = linkedIds(c.usersCards_dumpstersIDs)
          ensure(!links.includes(s.dumpster_ID) && links.length < 20)
          await db.users_Cards.update({
            where: { usersCards_ID: c.usersCards_ID },
            data: {
              usersCards_dumpstersIDs: [...links, s.dumpster_ID].join(';'),
            },
          })
        }
      }
      await db.dumpsters_Applications.update({
        where: { dumpstersApplications_ID: k },
        data: {
          dumpstersApplications_statusID: cancel ? 12 : review(bool(i.accept)),
          dumpstersApplications_dateReviewed: now,
          ...(!cancel ? { dumpstersApplications_reviewedBy: actor } : {}),
        },
      })
      return k
    }
    case 'REMOVE_SHELTER':
    case 'ADD_SHELTER': {
      let c = id(i.id),
        d = id(i.targetId),
        x = await card(c, actor)
      if (org) await managed(d)
      else await eligible(actor, d)
      let ls = linkedIds(x.usersCards_dumpstersIDs)
      if (i.kind === 'ADD_SHELTER') {
        ensure(!ls.includes(d) && ls.length < 20)
        ls.push(d)
      } else {
        ensure(ls.includes(d))
        ls = ls.filter((v) => v !== d)
      }
      await db.users_Cards.update({
        where: { usersCards_ID: c },
        data: { usersCards_dumpstersIDs: ls.join(';') },
      })
      return c
    }
    case 'REQUEST_ADDRESS':
    case 'REQUEST_ADDRESS_EDIT':
    case 'REQUEST_ADDRESS_DELETE': {
      let existing =
        i.kind === 'REQUEST_ADDRESS'
          ? null
          : await db.users_Address.findFirst({
              where: {
                usersAddress_ID: id(i.id),
                usersAddress_userID: actor,
                usersAddress_statusID: 24,
              },
            })
      if (i.kind !== 'REQUEST_ADDRESS') {
        ensure(existing && existing.usersAddress_ID !== actor)
        ensure(
          (await db.users_Address.count({
            where: { usersAddress_userID: actor, usersAddress_statusID: 24 },
          })) > 1
        )
      }
      let c = existing?.usersAddress_communityID ?? id(i.communityId),
        street =
          i.kind === 'REQUEST_ADDRESS_DELETE'
            ? existing!.usersAddress_street
            : demoName(i.street),
        house =
          i.kind === 'REQUEST_ADDRESS_DELETE'
            ? existing!.usersAddress_houseNumber
            : str(i.house, 12)
      let g = await db.community.findUnique({ where: { community_ID: c } })
      ensure(g)
      ensure(
        !(await db.address_Applications.findFirst({
          where: {
            addressApplications_userID: actor,
            addressApplications_statusID: 9,
          },
        }))
      )
      let k = newId()
      await db.address_Applications.create({
        data: {
          addressApplications_ID: k,
          addressApplications_dateAdded: now,
          addressApplications_typeID: existing
            ? i.kind === 'REQUEST_ADDRESS_EDIT'
              ? 19
              : 18
            : 17,
          addressApplications_userID: actor,
          addressApplications_statusID: 9,
          addressApplications_street: street,
          addressApplications_houseNumber: house,
          addressApplications_postCode: '00-000',
          addressApplications_addressTypeID: existing?.usersAddress_typeID ?? 2,
          addressApplications_communityID: c,
          addressApplications_city: g.community_name,
          addressApplications_addressID: existing?.usersAddress_ID,
        },
      })
      return k
    }
    case 'CANCEL_ADDRESS':
    case 'REVIEW_ADDRESS': {
      let k = id(i.id),
        x = await db.address_Applications.findFirst({
          where: {
            addressApplications_ID: k,
            addressApplications_statusID: 9,
            addressApplications_typeID: { in: [17, 18, 19] },
          },
        })
      ensure(x)
      let u = x.addressApplications_userID,
        cancel = i.kind === 'CANCEL_ADDRESS'
      if (cancel) ensure(actor === u)
      else {
        await resident(u)
        inScope(x.addressApplications_communityID)
        if (bool(i.accept)) {
          let existing = x.addressApplications_addressID
            ? await db.users_Address.findFirst({
                where: {
                  usersAddress_ID: x.addressApplications_addressID,
                  usersAddress_userID: u,
                  usersAddress_statusID: 24,
                },
              })
            : null
          if (x.addressApplications_typeID !== 17) {
            ensure(
              existing &&
                (!canonical.includes(u) || existing.usersAddress_ID !== u)
            )
            inScope(existing.usersAddress_communityID)
            ensure(
              existing.usersAddress_communityID ===
                x.addressApplications_communityID
            )
            ensure(
              (await db.users_Address.count({
                where: { usersAddress_userID: u, usersAddress_statusID: 24 },
              })) > 1
            )
          }
          if (x.addressApplications_typeID === 18) {
            ensure(existing)
            await db.users_Address.update({
              where: { usersAddress_ID: existing.usersAddress_ID },
              data: { usersAddress_statusID: 26 },
            })
          } else {
            ensure(
              !(await db.users_Address.findFirst({
                where: {
                  usersAddress_userID: u,
                  usersAddress_statusID: 24,
                  usersAddress_street: x.addressApplications_street,
                  usersAddress_houseNumber: x.addressApplications_houseNumber,
                  usersAddress_communityID: x.addressApplications_communityID,
                  ...(existing
                    ? { usersAddress_ID: { not: existing.usersAddress_ID } }
                    : {}),
                },
              }))
            )
            if (existing)
              await db.users_Address.update({
                where: { usersAddress_ID: existing.usersAddress_ID },
                data: { usersAddress_statusID: 26 },
              })
            await db.users_Address.create({
              data: {
                usersAddress_ID: newId(),
                usersAddress_userID: u,
                usersAddress_street: x.addressApplications_street,
                usersAddress_houseNumber: x.addressApplications_houseNumber,
                usersAddress_postCode: '00-000',
                usersAddress_city: x.addressApplications_city,
                usersAddress_typeID: x.addressApplications_addressTypeID,
                usersAddress_communityID: x.addressApplications_communityID,
                usersAddress_statusID: 24,
              },
            })
          }
        }
      }
      await db.address_Applications.update({
        where: { addressApplications_ID: k },
        data: {
          addressApplications_statusID: cancel ? 12 : review(bool(i.accept)),
          addressApplications_dateReviewed: now,
          ...(!cancel ? { addressApplications_reviewedBy: actor } : {}),
        },
      })
      return k
    }
    case 'ORDER_CARDS': {
      let n = id(i.quantity)
      ensure(n <= 20)
      ensure(
        !(await db.cardsBulk_Order.findFirst({
          where: { cardsBulkOrder_userID: actor, cardsBulkOrder_statusID: 19 },
        }))
      )
      let k = newId()
      await db.cardsBulk_Order.create({
        data: {
          cardsBulkOrder_ID: k,
          cardsBulkOrder_userID: actor,
          cardsBulkOrder_numOfCards: n,
          cardsBulkOrder_statusID: 19,
          cardsBulkOrder_orderDate: now,
        },
      })
      return k
    }
    case 'REVIEW_ORDER': {
      let k = id(i.id),
        x = await db.cardsBulk_Order.findFirst({
          where: { cardsBulkOrder_ID: k, cardsBulkOrder_statusID: 19 },
        })
      ensure(x && x.cardsBulkOrder_numOfCards >= 1)
      ensure(
        await db.users.findFirst({
          where: {
            users_ID: x.cardsBulkOrder_userID,
            users_typeID: { in: [9, 10] },
            users_statusID: 1,
          },
        })
      )
      let owner = x.cardsBulkOrder_userID,
        yes = bool(i.accept)
      if (yes) {
        ensure(x.cardsBulkOrder_numOfCards <= 20)
        let data = Array.from({ length: x.cardsBulkOrder_numOfCards }, () => {
          let cardId = newId()
          return {
            usersCards_ID: cardId,
            usersCards_userID: owner,
            usersCards_statusID: 4,
            usersCards_number: `DEMO-CARD-${cardId}`,
            usersCards_typeID: 26,
            usersCards_dumpstersIDs: '',
          }
        })
        await db.users_Cards.createMany({ data })
      }
      await db.cardsBulk_Order.update({
        where: { cardsBulkOrder_ID: k },
        data: { cardsBulkOrder_statusID: yes ? 20 : 21 },
      })
      return k
    }
    case 'ADD_OCCUPANT':
    case 'REMOVE_OCCUPANT': {
      let u = id(i.targetId)
      await resident(u)
      ensure(
        (await activeCommunities(db, u)).some((c) => communities.includes(c))
      )
      let x = await db.housingAssociation_Occupant.findFirst({
        where: {
          housingAssociationOccupant_associationID: actor,
          housingAssociationOccupant_occupantID: u,
          housingAssociationOccupant_statusID: 22,
        },
      })
      if (i.kind === 'ADD_OCCUPANT') {
        ensure(!x)
        let k = newId()
        await db.housingAssociation_Occupant.create({
          data: {
            housingAssociationOccupant_ID: k,
            housingAssociationOccupant_associationID: actor,
            housingAssociationOccupant_occupantID: u,
            housingAssociationOccupant_statusID: 22,
          },
        })
        return k
      }
      ensure(x)
      await db.users_Cards.updateMany({
        where: { usersCards_userID: actor, usersCards_rentedToUserID: u },
        data: { usersCards_rentedToUserID: null },
      })
      await db.housingAssociation_Occupant.update({
        where: {
          housingAssociationOccupant_ID: x.housingAssociationOccupant_ID,
        },
        data: { housingAssociationOccupant_statusID: 23 },
      })
      return x.housingAssociationOccupant_ID
    }
    case 'LEND_CARD': {
      let k = id(i.id),
        u = id(i.targetId),
        c = await card(k, actor)
      await resident(u)
      ensure(
        await db.housingAssociation_Occupant.findFirst({
          where: {
            housingAssociationOccupant_associationID: actor,
            housingAssociationOccupant_occupantID: u,
            housingAssociationOccupant_statusID: 22,
          },
        })
      )
      let links = linkedIds(c.usersCards_dumpstersIDs)
      ensure(links.length > 0)
      for (let d of links) {
        await managed(d)
        await eligible(u, d)
      }
      await db.users_Cards.update({
        where: { usersCards_ID: k },
        data: { usersCards_rentedToUserID: u },
      })
      return k
    }
    case 'RETURN_CARD': {
      let k = id(i.id),
        x = await db.users_Cards.findFirst({
          where: {
            usersCards_ID: k,
            usersCards_userID: actor,
            usersCards_statusID: 4,
            usersCards_rentedToUserID: { not: null },
          },
        })
      ensure(x)
      await db.users_Cards.update({
        where: { usersCards_ID: k },
        data: { usersCards_rentedToUserID: null },
      })
      return k
    }
    case 'SET_BIN': {
      let k = id(i.id),
        x = await db.dumpster_Bin.findUnique({ where: { dumpsterBin_ID: k } })
      ensure(x)
      await managed(x.dumpsterBin_dumpsterID)
      await db.dumpster_Bin.update({
        where: { dumpsterBin_ID: k },
        data: { dumpsterBin_isFull: bool(i.accept) },
      })
      return k
    }
    case 'EDIT_SHELTER': {
      let k = id(i.id)
      await managed(k)
      await db.dumpster.update({
        where: { dumpster_ID: k },
        data: { dumpster_name: demoName(i.text) },
      })
      return k
    }
    case 'ADD_DUMPSTER': {
      let c = id(i.communityId),
        g = await db.community.findUnique({ where: { community_ID: c } })
      ensure(g)
      let k = newId()
      await db.dumpster.create({
        data: {
          dumpster_ID: k,
          dumpster_name: demoName(i.text),
          dumpster_street: demoName(i.street),
          dumpster_city: g.community_name,
          dumpster_postCode: '00-000',
          dumpster_communityID: c,
          dumpster_houseNumbers: str(i.house, 12),
          dumpster_statusID: 27,
        },
      })
      await db.dumpster_Bin.createMany({
        data: [11, 12, 13, 14, 15].map((t) => ({
          dumpsterBin_ID: newId(),
          dumpsterBin_dumpsterID: k,
          dumpsterBin_typeID: t,
        })),
      })
      return k
    }
    case 'ADD_OWNER': {
      let d = id(i.id),
        u = id(i.targetId)
      await shelter(d)
      ensure(
        await db.users.findFirst({
          where: {
            users_ID: u,
            users_typeID: { in: [9, 10] },
            users_statusID: 1,
          },
        })
      )
      ensure(
        !(await db.dumpster_Owners.findFirst({
          where: {
            dumpsterOwners_dumpsterID: d,
            dumpsterOwners_ownerID: u,
            dumpsterOwners_statusID: 17,
          },
        }))
      )
      let k = newId()
      await db.dumpster_Owners.create({
        data: {
          dumpsterOwners_ID: k,
          dumpsterOwners_ownerID: u,
          dumpsterOwners_dumpsterID: d,
          dumpsterOwners_statusID: 17,
        },
      })
      return k
    }
    case 'ADD_CONTRACT': {
      let d = id(i.id),
        s = await managed(d),
        from = date(i.from),
        to = date(i.to)
      ensure(from < to)
      ensure(
        !(await db.dumpster_Contract.findFirst({
          where: {
            dumpsterContract_dumpsterID: d,
            dumpsterContract_statusID: 15,
            dumpsterContract_dateFrom: { lte: to },
            dumpsterContract_dateTo: { gte: from },
          },
        }))
      )
      let k = newId()
      await db.dumpster_Contract.create({
        data: {
          dumpsterContract_ID: k,
          dumpsterContract_number: `DEMO-UM-${k}`,
          dumpsterContract_dumpsterID: d,
          dumpsterContract_dateFrom: from,
          dumpsterContract_dateTo: to,
          dumpsterContract_statusID: 15,
          dumpsterContract_communityID: s.dumpster_communityID,
        },
      })
      return k
    }
    case 'ARCHIVE_CONTRACT':
    case 'SET_RATE': {
      let k = id(i.id),
        x = await db.dumpster_Contract.findFirst({
          where: { dumpsterContract_ID: k, dumpsterContract_statusID: 15 },
        })
      ensure(x)
      await managed(x.dumpsterContract_dumpsterID)
      if (i.kind === 'ARCHIVE_CONTRACT') {
        await db.rate.updateMany({
          where: { rate_dumpsterContractID: k, rate_statusID: 13 },
          data: { rate_statusID: 14 },
        })
        await db.dumpster_Contract.update({
          where: { dumpsterContract_ID: k },
          data: { dumpsterContract_statusID: 16 },
        })
        return k
      }
      let type = id(i.typeId),
        v = i.value
      ensure(
        [11, 12, 13, 14, 15].includes(type) &&
          typeof v === 'number' &&
          Number.isFinite(v) &&
          v >= 0 &&
          v <= 1000
      )
      await db.rate.updateMany({
        where: {
          rate_dumpsterContractID: k,
          rate_typeID: type,
          rate_statusID: 13,
        },
        data: { rate_statusID: 14 },
      })
      let rateId = newId()
      await db.rate.create({
        data: {
          rate_ID: rateId,
          rate_value: v,
          rate_dumpsterContractID: k,
          rate_typeID: type,
          rate_statusID: 13,
        },
      })
      return rateId
    }
    case 'UPDATE_ORG_NAME': {
      await db.users.update({
        where: { users_ID: actor },
        data: { users_name: demoName(i.text) },
      })
      return actor
    }
    case 'CREATE_RESIDENT':
    case 'CREATE_OFFICIAL': {
      let c = id(i.communityId),
        g = await db.community.findUnique({ where: { community_ID: c } })
      ensure(g)
      if (r !== 7) inScope(c)
      let k = newId(),
        role = i.kind === 'CREATE_RESIDENT' ? 4 : r === 7 ? 6 : 5
      await db.users.create({
        data: {
          users_ID: k,
          users_login: `sandbox-${role}-${k}@demo.invalid`,
          users_password: `disabled-${k}`,
          users_typeID: role,
          users_statusID: 1,
          users_identificationNumber: `DEMO-SANDBOX-${k}`,
          users_name: demoName(i.text),
        },
      })
      await db.users_Address.create({
        data: {
          usersAddress_ID: newId(),
          usersAddress_userID: k,
          usersAddress_street: 'Demo ulica',
          usersAddress_houseNumber: '1',
          usersAddress_postCode: '00-000',
          usersAddress_city: g.community_name,
          usersAddress_typeID: 3,
          usersAddress_communityID: c,
          usersAddress_statusID: 24,
        },
      })
      return k
    }
    case 'BLOCK_OFFICIAL': {
      let k = id(i.id)
      ensure(!canonical.includes(k))
      let x = await db.users.findFirst({
        where: {
          users_ID: k,
          users_typeID: r === 7 ? 6 : 5,
          users_statusID: 1,
        },
      })
      ensure(x)
      if (r !== 7) await within(k)
      await db.users.update({
        where: { users_ID: k },
        data: { users_statusID: 2 },
      })
      await db.users_Address.updateMany({
        where: { usersAddress_userID: k, usersAddress_statusID: 24 },
        data: { usersAddress_statusID: 26 },
      })
      return k
    }
    default:
      return bad()
  }
}
