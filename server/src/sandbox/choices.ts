import type { Prisma, Users } from '@prisma/client'
import { activeCommunities } from '../utils/routeAuth'
import { capabilities, type Command } from './commands'
import { linkedIds } from '../services/official/scope'

type Choice = { id: number; label: string }
export async function commandChoices(
  db: Prisma.TransactionClient,
  a: Users,
  kind: Command
): Promise<Record<string, Choice[]>> {
  if (!capabilities(a.users_typeID).includes(kind)) return {}
  const u = a.users_ID,
    r = a.users_typeID,
    org = [9, 10].includes(r),
    mun = [5, 6].includes(r),
    cs = await activeCommunities(db, u),
    take = 300
  const allShelters = () =>
    db.dumpster.findMany({
      where: {
        dumpster_statusID: 27,
        ...(org
          ? {
              DumpsterOwners: {
                some: {
                  dumpsterOwners_ownerID: u,
                  dumpsterOwners_statusID: 17,
                },
              },
            }
          : r === 7
            ? {}
            : { dumpster_communityID: { in: cs } }),
      },
      take,
      orderBy: { dumpster_ID: 'desc' },
    })
  const shelterOptions = async () =>
    (await allShelters()).map((x) => ({
      id: x.dumpster_ID,
      label: x.dumpster_name,
    }))
  const cardOptions = async () =>
    (
      await db.users_Cards.findMany({
        where: {
          usersCards_statusID: 4,
          ...(mun
            ? {
                user: {
                  users_typeID: 4,
                  UsersAddress: {
                    some: {
                      usersAddress_statusID: 24,
                      usersAddress_communityID: { in: cs },
                    },
                  },
                },
              }
            : { usersCards_userID: u }),
          ...(kind === 'RETURN_CARD'
            ? { usersCards_rentedToUserID: { not: null } }
            : { usersCards_rentedToUserID: null }),
        },
        take,
        orderBy: { usersCards_ID: 'desc' },
      })
    ).map((x) => ({ id: x.usersCards_ID, label: x.usersCards_number }))
  const eligibleResidents = async () =>
    (
      await db.users.findMany({
        where: {
          users_typeID: 4,
          users_statusID: 1,
          UsersAddress: {
            some: {
              usersAddress_statusID: 24,
              usersAddress_communityID: { in: cs },
            },
          },
        },
        select: { users_ID: true, users_name: true },
        take,
        orderBy: { users_ID: 'desc' },
      })
    ).map((x) => ({ id: x.users_ID, label: x.users_name }))
  const communityOptions = async () =>
    (
      await db.community.findMany({
        where: mun ? { community_ID: { in: cs } } : {},
        take,
      })
    ).map((x) => ({ id: x.community_ID, label: x.community_name }))
  const applicationWhere = mun
    ? {
        users_statusID: 1,
        UsersAddress: {
          some: {
            usersAddress_communityID: { in: cs },
            usersAddress_statusID: 24,
          },
        },
      }
    : undefined
  const scopedResident: Prisma.UsersWhereInput = {
    users_typeID: 4,
    users_statusID: 1,
    UsersAddress: {
      some: { usersAddress_statusID: 24, usersAddress_communityID: { in: cs } },
      none: {
        usersAddress_statusID: 24,
        usersAddress_communityID: { notIn: cs },
      },
    },
  }
  const scopedResidentOptions = async () =>
    (
      await db.users.findMany({
        where: scopedResident,
        select: { users_ID: true, users_name: true },
        take,
        orderBy: { users_ID: 'desc' },
      })
    ).map((x) => ({ id: x.users_ID, label: x.users_name }))
  const scopedCommunities = async () =>
    (
      await db.community.findMany({ where: { community_ID: { in: cs } }, take })
    ).map((x) => ({ id: x.community_ID, label: x.community_name }))
  const residentContracts = async () =>
    db.users_Contract.findMany({
      where: {
        usersContract_statusID: 15,
        usersContract_communityID: { in: cs },
        user: scopedResident,
      },
      select: { usersContract_ID: true, usersContract_number: true },
      orderBy: { usersContract_ID: 'desc' },
      take,
    })
  switch (kind) {
    case 'REVIEW_RESIDENT':
      return {
        id: (
          await db.users.findMany({
            where: {
              users_typeID: 4,
              users_statusID: 3,
              UsersAddress: {
                some: {
                  usersAddress_statusID: { in: [24, 25] },
                  usersAddress_communityID: { in: cs },
                },
                none: {
                  usersAddress_statusID: { in: [24, 25] },
                  usersAddress_communityID: { notIn: cs },
                },
              },
            },
            select: { users_ID: true, users_name: true },
            take,
          })
        ).map((x) => ({ id: x.users_ID, label: x.users_name })),
      }
    case 'EDIT_RESIDENT_NAME':
    case 'BLOCK_RESIDENT':
      return { id: (await scopedResidentOptions()).filter((x) => x.id !== 4) }
    case 'ADD_RESIDENT_CONTRACT':
      return {
        id: await scopedResidentOptions(),
        communityId: await scopedCommunities(),
      }
    case 'EDIT_RESIDENT_CONTRACT':
    case 'ARCHIVE_RESIDENT_CONTRACT':
    case 'SET_RESIDENT_RATE':
      return {
        id: (await residentContracts()).map((x) => ({
          id: x.usersContract_ID,
          label: x.usersContract_number,
        })),
      }
    case 'RETIRE_RESIDENT_RATE': {
      const contracts = await residentContracts()
      return {
        id: (
          await db.rate.findMany({
            where: {
              rate_statusID: 13,
              rate_userContractID: {
                in: contracts.map((c) => c.usersContract_ID),
              },
              rate_dumpsterContractID: null,
            },
            take,
            orderBy: { rate_ID: 'desc' },
          })
        ).map((x) => ({
          id: x.rate_ID,
          label: `Stawka ${x.rate_value} · typ ${x.rate_typeID}`,
        })),
      }
    }
    case 'RETIRE_OWNER':
      return {
        id: (
          await db.dumpster_Owners.findMany({
            where: {
              dumpsterOwners_statusID: 17,
              dumpster: { dumpster_statusID: 27 },
              owner: { users_typeID: { in: [9, 10] } },
            },
            include: {
              owner: { select: { users_name: true } },
              dumpster: { select: { dumpster_name: true } },
            },
            orderBy: { dumpsterOwners_ID: 'desc' },
            take,
          })
        ).map((x) => ({
          id: x.dumpsterOwners_ID,
          label: `${x.dumpster.dumpster_name} · ${x.owner.users_name}`,
        })),
      }
    case 'RETIRE_SHELTER':
      return { id: await shelterOptions() }

    case 'DIRECT_CARD':
      return {
        id: await scopedResidentOptions(),
        targetId: await shelterOptions(),
      }
    case 'DIRECT_LINK':
    case 'DIRECT_UNLINK': {
      const shelters = await allShelters(),
        ids = new Set(shelters.map((s) => s.dumpster_ID))
      const cards = await db.users_Cards.findMany({
        where: {
          usersCards_statusID: 4,
          usersCards_rentedToUserID: null,
          user: scopedResident,
        },
        take,
        orderBy: { usersCards_ID: 'desc' },
      })
      return {
        id: cards
          .filter((c) =>
            linkedIds(c.usersCards_dumpstersIDs).every((d) => ids.has(d))
          )
          .map((c) => ({ id: c.usersCards_ID, label: c.usersCards_number })),
        targetId: await shelterOptions(),
      }
    }
    case 'DIRECT_ADDRESS_ADD':
      return {
        targetId: await scopedResidentOptions(),
        communityId: await scopedCommunities(),
      }
    case 'ORG_ADDRESS_ADD':
      return { communityId: await scopedCommunities() }
    case 'DIRECT_ADDRESS_EDIT':
    case 'DIRECT_ADDRESS_RETIRE':
    case 'ORG_ADDRESS_EDIT':
    case 'ORG_ADDRESS_RETIRE': {
      const addresses = await db.users_Address.findMany({
        where: {
          usersAddress_statusID: 24,
          usersAddress_communityID: { in: cs },
          ...(org ? { usersAddress_userID: u } : { user: scopedResident }),
        },
        take,
        orderBy: { usersAddress_ID: 'desc' },
      })
      return {
        id: addresses
          .filter((x) => x.usersAddress_ID !== x.usersAddress_userID)
          .map((x) => ({
            id: x.usersAddress_ID,
            label: `${x.usersAddress_street} ${x.usersAddress_houseNumber} · ${x.usersAddress_userID}`,
          })),
      }
    }
    case 'RETIRE_RATE': {
      const ds = await allShelters()
      const rates = await db.rate.findMany({
        where: {
          rate_statusID: 13,
          dumpsterContract: {
            dumpsterContract_statusID: 15,
            dumpsterContract_dumpsterID: { in: ds.map((x) => x.dumpster_ID) },
          },
        },
        take,
        orderBy: { rate_ID: 'desc' },
      })
      return {
        id: rates.map((x) => ({
          id: x.rate_ID,
          label: `Stawka ${x.rate_value} · typ ${x.rate_typeID}`,
        })),
      }
    }
    case 'EDIT_OFFICIAL':
    case 'RESTORE_OFFICIAL': {
      const restoring = kind === 'RESTORE_OFFICIAL'
      const officials = await db.users.findMany({
        where: {
          users_typeID: r === 7 ? 6 : 5,
          users_statusID: restoring ? 2 : 1,
          users_ID: { notIn: [4, 5, 6, 7, 9, 10] },
          ...(r === 7
            ? {}
            : {
                UsersAddress: {
                  some: {
                    usersAddress_statusID: restoring ? 26 : 24,
                    usersAddress_communityID: { in: cs },
                  },
                  none: {
                    usersAddress_statusID: restoring ? 26 : 24,
                    usersAddress_communityID: { notIn: cs },
                  },
                },
              }),
        },
        include: { UsersAddress: true },
        take,
        orderBy: { users_ID: 'desc' },
      })
      return {
        id: officials
          .filter(
            (x) =>
              !restoring ||
              (x.UsersAddress.length === 1 &&
                x.UsersAddress[0].usersAddress_statusID === 26)
          )
          .map((x) => ({ id: x.users_ID, label: x.users_name })),
      }
    }

    case 'REQUEST_CARD':
      return { targetId: await shelterOptions() }
    case 'BLOCK_CARD':
    case 'RETURN_CARD':
      return { id: await cardOptions() }
    case 'REQUEST_SHELTER':
    case 'REMOVE_SHELTER':
    case 'ADD_SHELTER':
      return { id: await cardOptions(), targetId: await shelterOptions() }
    case 'CANCEL_CARD':
    case 'REVIEW_CARD': {
      let xs = await db.cards_Applications.findMany({
        where: {
          cardsApplications_statusID: 9,
          cardsApplications_typeID: 16,
          ...(mun
            ? { user: applicationWhere }
            : { cardsApplications_userID: u }),
        },
        take,
        orderBy: { cardsApplications_ID: 'desc' },
      })
      let ds = new Set((await allShelters()).map((x) => x.dumpster_ID))
      return {
        id: xs
          .filter(
            (x) =>
              !mun ||
              linkedIds(x.cardsApplications_dumpstersIDs).every((d) =>
                ds.has(d)
              )
          )
          .map((x) => ({
            id: x.cardsApplications_ID,
            label: `Wniosek #${x.cardsApplications_ID} · mieszkaniec ${x.cardsApplications_userID}`,
          })),
      }
    }
    case 'CANCEL_NAME':
    case 'REVIEW_NAME':
      return {
        id: (
          await db.personalData_Applications.findMany({
            where: {
              personalDataApplications_statusID: 9,
              personalDataApplications_typeID: 21,
              ...(mun
                ? { user: applicationWhere }
                : { personalDataApplications_userID: u }),
            },
            take,
            orderBy: { personalDataApplications_ID: 'desc' },
          })
        ).map((x) => ({
          id: x.personalDataApplications_ID,
          label: `Wniosek #${x.personalDataApplications_ID} · ${x.personalDataApplications_name}`,
        })),
      }
    case 'CANCEL_SHELTER':
    case 'REVIEW_SHELTER':
      return {
        id: (
          await db.dumpsters_Applications.findMany({
            where: {
              dumpstersApplications_statusID: 9,
              dumpstersApplications_typeID: 20,
              ...(mun
                ? {
                    user: applicationWhere,
                    dumpster: { dumpster_communityID: { in: cs } },
                  }
                : { dumpstersApplications_userID: u }),
            },
            take,
            orderBy: { dumpstersApplications_ID: 'desc' },
          })
        ).map((x) => ({
          id: x.dumpstersApplications_ID,
          label: `Wniosek #${x.dumpstersApplications_ID} · altana ${x.dumpstersApplications_dumpsterID}`,
        })),
      }
    case 'CANCEL_ADDRESS':
    case 'REVIEW_ADDRESS':
      return {
        id: (
          await db.address_Applications.findMany({
            where: {
              addressApplications_statusID: 9,
              addressApplications_typeID: { in: [17, 18, 19] },
              ...(mun
                ? { addressApplications_communityID: { in: cs } }
                : { addressApplications_userID: u }),
            },
            take,
            orderBy: { addressApplications_ID: 'desc' },
          })
        ).map((x) => ({
          id: x.addressApplications_ID,
          label: `Wniosek #${x.addressApplications_ID} · ${x.addressApplications_city}`,
        })),
      }
    case 'REQUEST_ADDRESS_EDIT':
    case 'REQUEST_ADDRESS_DELETE':
      return {
        id: (
          await db.users_Address.findMany({
            where: {
              usersAddress_userID: u,
              usersAddress_statusID: 24,
              usersAddress_ID: { not: u },
            },
            take,
          })
        ).map((x) => ({
          id: x.usersAddress_ID,
          label: `${x.usersAddress_street} ${x.usersAddress_houseNumber}`,
        })),
      }
    case 'REQUEST_ADDRESS':
    case 'CREATE_RESIDENT':
    case 'CREATE_OFFICIAL':
    case 'ADD_DUMPSTER':
      return { communityId: await communityOptions() }
    case 'REVIEW_ORDER':
      return {
        id: (
          await db.cardsBulk_Order.findMany({
            where: { cardsBulkOrder_statusID: 19 },
            take,
            orderBy: { cardsBulkOrder_ID: 'desc' },
          })
        ).map((x) => ({
          id: x.cardsBulkOrder_ID,
          label: `Zamówienie #${x.cardsBulkOrder_ID} · ${x.cardsBulkOrder_numOfCards} kart`,
        })),
      }
    case 'ADD_OCCUPANT':
      return { targetId: await eligibleResidents() }
    case 'REMOVE_OCCUPANT':
    case 'LEND_CARD': {
      let xs = await db.housingAssociation_Occupant.findMany({
        where: {
          housingAssociationOccupant_associationID: u,
          housingAssociationOccupant_statusID: 22,
        },
        select: { occupant: { select: { users_ID: true, users_name: true } } },
        take,
      })
      return {
        targetId: xs.map((x) => ({
          id: x.occupant.users_ID,
          label: x.occupant.users_name,
        })),
        ...(kind === 'LEND_CARD' ? { id: await cardOptions() } : {}),
      }
    }
    case 'SET_BIN': {
      let ds = await allShelters()
      return {
        id: (
          await db.dumpster_Bin.findMany({
            where: {
              dumpsterBin_dumpsterID: { in: ds.map((x) => x.dumpster_ID) },
            },
            take,
          })
        ).map((x) => ({
          id: x.dumpsterBin_ID,
          label: `${ds.find((d) => d.dumpster_ID === x.dumpsterBin_dumpsterID)?.dumpster_name} · typ ${x.dumpsterBin_typeID}`,
        })),
      }
    }
    case 'EDIT_SHELTER':
    case 'ADD_CONTRACT':
      return { id: await shelterOptions() }
    case 'ADD_OWNER':
      return {
        id: await shelterOptions(),
        targetId: (
          await db.users.findMany({
            where: { users_typeID: { in: [9, 10] }, users_statusID: 1 },
            select: { users_ID: true, users_name: true },
            take,
          })
        ).map((x) => ({ id: x.users_ID, label: x.users_name })),
      }
    case 'ARCHIVE_CONTRACT':
    case 'EDIT_CONTRACT':
    case 'SET_RATE': {
      let ds = await allShelters()
      return {
        id: (
          await db.dumpster_Contract.findMany({
            where: {
              dumpsterContract_statusID: 15,
              dumpsterContract_dumpsterID: { in: ds.map((x) => x.dumpster_ID) },
            },
            take,
          })
        ).map((x) => ({
          id: x.dumpsterContract_ID,
          label: x.dumpsterContract_number,
        })),
      }
    }
    case 'BLOCK_OFFICIAL':
      return {
        id: (
          await db.users.findMany({
            where: {
              users_typeID: r === 7 ? 6 : 5,
              users_statusID: 1,
              users_ID: { notIn: [4, 5, 6, 7, 9, 10] },
              ...(r === 7
                ? {}
                : {
                    UsersAddress: {
                      some: {
                        usersAddress_statusID: 24,
                        usersAddress_communityID: { in: cs },
                      },
                    },
                  }),
            },
            select: { users_ID: true, users_name: true },
            take,
          })
        ).map((x) => ({ id: x.users_ID, label: x.users_name })),
      }
    default:
      return {}
  }
}
