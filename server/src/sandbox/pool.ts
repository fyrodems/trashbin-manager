import { Prisma, PrismaClient } from '@prisma/client'
import { createHash, randomBytes } from 'node:crypto'
import { AsyncLocalStorage } from 'node:async_hooks'
import { installReadGuard } from '../api/readGuard'
import { assertDemoIdentities, getDemoIdentity, isDemoRole } from '../api/demoIdentity'
import type { SlotConfig } from './config'
import { executeCommand } from './commands'

export type LeaseRow = {
  generation: number; role_version: number; role_id: number | null
  expires_at: Date | null; idle_expires_at: Date | null; state: string
}
export type RoleBinding = { generation: number; version: number; role: number }
const token = () => randomBytes(32).toString('hex')
export const hashSession = (value: unknown) =>
  typeof value === 'string' && /^[a-f0-9]{64}$/.test(value) ? createHash('sha256').update(value).digest('hex') : null
const validity = Prisma.sql`state = 'leased' AND expires_at > clock_timestamp() AND idle_expires_at > clock_timestamp()`
const columns = Prisma.sql`generation, role_version, role_id, expires_at, idle_expires_at, state`
const internal = new AsyncLocalStorage<'fence' | 'probe' | 'command'>()

class Slot {
  ready = false
  phase = 'direct'
  readonly runtime: PrismaClient
  readonly control: PrismaClient
  readonly reset: PrismaClient
  constructor(readonly config: SlotConfig) {
    this.runtime = new PrismaClient({ datasourceUrl: config.runtime })
    this.control = new PrismaClient({ datasourceUrl: config.control })
    this.reset = new PrismaClient({ datasourceUrl: config.reset })
    installReadGuard(this.runtime, params => (
      internal.getStore() === 'fence' && params.action === 'queryRaw'
    ) || (
      internal.getStore() === 'probe' && params.model === 'Users' && params.action === 'updateMany'
    ) || (internal.getStore() === 'command' && ['create','createMany','update','updateMany'].includes(params.action) &&
      ['Users','Users_Address','Users_Cards','Cards_Applications','Address_Applications','Dumpsters_Applications','PersonalData_Applications','CardsBulk_Order','HousingAssociation_Occupant','Dumpster','Dumpster_Bin','Dumpster_Owners','Dumpster_Contract','Users_Contract','Rate'].includes(params.model || '')))
  }
  async check() {
    // All clients are directed to a fixed database; demonstrate exact role and database.
    for (const kind of ['runtime', 'control', 'reset'] as const) {
      this.phase = `direct-${kind}`
      const client = this[kind]
      const rows = await internal.run('fence', async () => await client.$queryRaw<{ db: string; role: string; cross: boolean }[]>`
        SELECT current_database() AS db, current_user AS role,
          has_database_privilege(current_user,${`trashbin_sandbox_slot${3-this.config.id}`}::text,'CONNECT') AS cross
      `)
      if (rows[0]?.db !== `trashbin_sandbox_slot${this.config.id}` ||
          rows[0]?.role !== `trashbin_slot${this.config.id}_${kind}` || rows[0]?.cross !== false) throw new Error('Invalid isolated slot identity')
    }
    // PrismaPromise is lazy: await INSIDE AsyncLocalStorage.run so the
    // middleware sees the fence. Run this same check in the local CI path.
    this.phase = 'runtime-grants'
    const [rights] = await internal.run('fence',async () => await this.runtime.$queryRaw<{command:boolean;delete:boolean;secret:boolean;reset:boolean}[]>`SELECT has_function_privilege(current_user,'sandbox_control.begin_command(text,integer,integer,integer)','EXECUTE') AS command,has_table_privilege(current_user,'public."Users"','DELETE') AS delete,has_column_privilege(current_user,'public."Users"','users_password','UPDATE') AS secret,has_function_privilege(current_user,'sandbox_control.restore_fixture(integer,text)','EXECUTE') AS reset`)
    if (!rights?.command || rights.delete || rights.secret || rights.reset) throw new Error('Invalid command grants')
    if (this.config.hosted) {
      // Direct connection is the runtime path; independently exercise the pooled
      // endpoint in interactive transactions without writing any business data.
      this.phase = 'fixture-version'
      const [version] = await this.control.$queryRaw<{version:string}[]>`SELECT version FROM sandbox_control.fixture_meta`
      if (version?.version !== 'stage8cde-v1') throw new Error('Unsupported slot version')
      for (const kind of ['runtime','control','reset'] as const) {
        this.phase = `pooled-${kind}`
        const url = new URL(this.config[kind]); url.hostname = url.hostname.replace('.', '-pooler.')
        url.searchParams.delete('options'); url.searchParams.set('pgbouncer','true')
        const pooled = new PrismaClient({datasourceUrl:url.toString()})
        try {
          await pooled.$transaction(async tx => {
            const [row] = await tx.$queryRaw<{db:string;role:string;cross:boolean}[]>`SELECT current_database() AS db,current_user AS role,has_database_privilege(current_user,${`trashbin_sandbox_slot${3-this.config.id}`}::text,'CONNECT') AS cross`
            if (row?.db !== `trashbin_sandbox_slot${this.config.id}` || row.role !== `trashbin_slot${this.config.id}_${kind}` || row.cross !== false) throw new Error('Invalid pooled slot identity')
          }, {maxWait:10000,timeout:15000})
        } finally { await pooled.$disconnect() }
      }
    }
    this.phase = 'fixture-identities'
    await assertDemoIdentities(this.runtime, true)
    this.phase = 'ready'
  }
  async lookup(hash: string) {
    const rows = await this.control.$queryRaw<LeaseRow[]>`
      SELECT ${columns} FROM sandbox_control.lease WHERE lease_hash = ${hash} AND ${validity}
    `
    return rows[0] ?? null
  }
  async acquire(hash: string) {
    const rows = await this.control.$queryRaw<LeaseRow[]>`
      UPDATE sandbox_control.lease SET state='leased', generation=generation+1, role_version=0, role_id=NULL, command_count=0,
        lease_hash=${hash}, expires_at=clock_timestamp()+interval '2 hours',
        idle_expires_at=clock_timestamp()+interval '45 minutes'
      WHERE state='free' RETURNING ${columns}
    `
    return rows[0] ?? null
  }
  async fenceForReset(hash: string | null) {
    // UPDATE waits for active slot transactions holding FOR SHARE on this same row.
    // Once committed, no old request may enter, even if the process crashes mid-reset.
    const condition = hash
      ? Prisma.sql`lease_hash=${hash} AND ${validity}`
      : Prisma.sql`state='leased' AND (expires_at <= clock_timestamp() OR idle_expires_at <= clock_timestamp())`
    const rows = await this.control.$queryRaw<{generation: number}[]>`
      UPDATE sandbox_control.lease SET state='resetting', generation=generation+1, role_id=NULL,
        lease_hash=NULL, expires_at=NULL, idle_expires_at=NULL, role_version=0
      WHERE ${condition} RETURNING generation
    `
    return rows[0]?.generation ?? null
  }
  async restore(generation: number, hash: string | null) {
    try {
      const rows = await this.reset.$queryRaw<{ok: boolean}[]>`
        SELECT sandbox_control.restore_fixture(${generation}::int, ${hash}::text) AS ok
      `
      if (!rows[0]?.ok) throw new Error('Reset generation mismatch')
      return true
    } catch {
      // The first committed fence remains effective even if this update fails.
      await this.control.$executeRaw`
        UPDATE sandbox_control.lease SET state='quarantined' WHERE state='resetting' AND generation=${generation}
      `.catch(() => undefined)
      return false
    }
  }
  async role(hash: string, role: number | null) {
    const rows = await this.control.$queryRaw<LeaseRow[]>`
      UPDATE sandbox_control.lease SET role_id=${role}::int, role_version=role_version+1,
        idle_expires_at=LEAST(expires_at, clock_timestamp()+interval '45 minutes')
      WHERE lease_hash=${hash} AND ${validity} RETURNING ${columns}
    `
    return rows[0] ?? null
  }
  async execute<T>(hash: string, binding: RoleBinding, fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T | null> {
    return this.runtime.$transaction(async tx => {
      const [row] = await internal.run('fence', async () => await tx.$queryRaw<{ok: boolean}[]>`
        SELECT sandbox_control.lock_lease(${hash}, ${binding.generation}::int, ${binding.version}::int, ${binding.role}::int) AS ok
      `)
      if (!row?.ok) return null
      return fn(tx)
    }, { maxWait: 3000, timeout: 12000 })
  }
  async command(hash: string, binding: RoleBinding, input: unknown) {
    return this.runtime.$transaction(async tx => {
      const [row] = await internal.run('fence', async () => await tx.$queryRaw<{ok:boolean}[]>`SELECT sandbox_control.begin_command(${hash}, ${binding.generation}::int, ${binding.version}::int, ${binding.role}::int) AS ok`)
      if (!row?.ok) return null
      const actor = await getDemoIdentity(binding.role, tx)
      if (!actor) throw new Error('Rejected command')
      const result = await internal.run('command', () => executeCommand(tx, actor, input))
      const [valid] = await internal.run('fence', async () => await tx.$queryRaw<{ok:boolean}[]>`SELECT sandbox_control.touch_lease(${hash}, ${binding.generation}::int, ${binding.version}::int, ${binding.role}::int) AS ok`)
      if (!valid?.ok) throw new Error('Rejected command')
      return result
    }, {maxWait:3000, timeout:12000})
  }
  async disconnect() {
    await Promise.all([this.runtime.$disconnect(), this.control.$disconnect(), this.reset.$disconnect()])
  }
}

export class SandboxPool {
  private readonly slots: Slot[]
  constructor(config: SlotConfig[]) { this.slots = config.map(slot => new Slot(slot)) }
  async initialize() {
    // A disconnected or invalid slot is unavailable, not a reason to take
    // the master reader offline. Recovery requires restarting after repair.
    await Promise.all(this.slots.map(async slot => {
      try { await slot.check(); slot.ready = true }
      catch (error) {
        const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code :
          error instanceof Prisma.PrismaClientInitializationError ? error.errorCode : undefined
        console.warn(JSON.stringify({event:'sandbox_preflight_failed',slot:slot.config.id,phase:slot.phase,
          code: typeof code === 'string' && /^P[0-9]{4}$/.test(code) ? code : 'CHECK_FAILED'}))
        slot.ready = false; await slot.disconnect().catch(() => undefined)
      }
    }))
    const hosted = this.slots.some(slot => slot.config.hosted)
    const ready = this.slots.filter(slot => slot.ready).length
    if (hosted && ready !== this.slots.length) {
      // Do not partially activate a hosted release when any slot fails preflight.
      await Promise.all(this.slots.map(async slot=>{slot.ready=false;await slot.disconnect().catch(()=>undefined)}))
    }
    console.log(JSON.stringify({event:'sandbox_readiness',hosted,validatedSlots:ready,activeSlots:this.slots.filter(slot=>slot.ready).length}))
  }
  get available() { return this.slots.some(slot => slot.ready) }
  async disconnect() { await Promise.all(this.slots.map(slot => slot.disconnect())) }
  private async find(hash: string) {
    for (const slot of this.slots) {
      if (!slot.ready) continue
      const row = await slot.lookup(hash).catch(() => null)
      if (row) return { slot, row }
    }
    return null
  }
  async status(hash: string) {
    return (await this.find(hash))?.row ?? null
  }
  async start() {
    const secret = token()
    const hash = hashSession(secret)!
    for (const slot of this.slots) {
      if (!slot.ready) continue
      const row = await slot.acquire(hash).catch(() => null)
      if (row) return { secret, row }
    }
    // Reclaim expired slots on demand, not with a background worker.
    for (const slot of this.slots) {
      if (!slot.ready) continue
      const gen = await slot.fenceForReset(null).catch(() => null)
      if (gen === null) continue
      if (await slot.restore(gen, hash)) {
        const row = await slot.lookup(hash)
        if (row) return { secret, row }
      }
    }
    return null
  }
  async reset(hash: string, release = false) {
    const existing = await this.find(hash)
    if (!existing) return null
    const gen = await existing.slot.fenceForReset(hash)
    if (gen === null) return null
    const secret = release ? null : token()
    const nextHash = secret ? hashSession(secret)! : null
    const ok = await existing.slot.restore(gen, nextHash)
    if (!ok) return { ok: false as const }
    return { ok: true as const, secret, row: nextHash ? await existing.slot.lookup(nextHash) : null }
  }
  async role(hash: string, role: number | null) {
    if (role !== null && !isDemoRole(role)) return null
    const existing = await this.find(hash)
    if (!existing) return null
    const row = await existing.slot.role(hash, role)
    if (!row || role === null) return row
    const binding = { generation: row.generation, version: row.role_version, role }
    const identity = await existing.slot.execute(hash, binding, tx => getDemoIdentity(role, tx))
    return identity ? row : null
  }
  async execute<T>(hash: string, binding: RoleBinding, fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    const existing = await this.find(hash)
    if (!existing) return null
    return existing.slot.execute(hash, binding, fn)
  }
  async command(hash: string, binding: RoleBinding, input: unknown) {
    const existing = await this.find(hash)
    if (!existing) return null
    return existing.slot.command(hash, binding, input)
  }
  /** One deliberately narrow synthetic write proves the fence. Not a business command. */
  async probe(hash: string, binding: RoleBinding, name: string) {
    if (binding.role !== 4 || !/^POC-[A-Z0-9]{1,16}$/.test(name)) return null
    return this.execute(hash, binding, async tx => {
      const user = await getDemoIdentity(4, tx)
      if (!user) return null
      const result = await internal.run('probe', async () => await tx.users.updateMany({
        where: { users_ID: 4, users_typeID: 4, users_statusID: 1 },
        data: { users_name: name },
      }))
      if (result.count !== 1) return null
      const [row] = await internal.run('fence', async () => await tx.$queryRaw<{ok: boolean}[]>`
        SELECT sandbox_control.touch_lease(${hash}, ${binding.generation}::int, ${binding.version}::int, ${binding.role}::int) AS ok
      `)
      // If the lease expires while executing, roll back the command.
      if (!row?.ok) throw new Error('Lease expired during command')
      return { ok: true }
    })
  }
}
