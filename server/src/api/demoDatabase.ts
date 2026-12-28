import { PrismaClient } from '@prisma/client'
import { runtimeDatabaseUrl } from './runtimeDatabaseUrl'

// This isolated startup probe deliberately does not use or weaken the
// application read-only middleware. No raw SQL is exposed to resolvers.
export async function assertReadOnlyDatabase() {
  const probe = new PrismaClient({ datasourceUrl: runtimeDatabaseUrl() })
  try {
    const [result] = await probe.$queryRaw<{ unsafe: boolean }[]>`
      SELECT (
        EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls OR rolreplication))
        OR has_schema_privilege(current_user, current_schema(), 'CREATE')
        OR EXISTS (
          SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
          WHERE n.nspname = current_schema() AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
          AND (pg_has_role(current_user, c.relowner, 'MEMBER')
            OR has_table_privilege(current_user, c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
            OR has_any_column_privilege(current_user, c.oid, 'INSERT, UPDATE, REFERENCES'))
        )
      ) AS unsafe
    `
    const [limits] = await probe.$queryRaw<{ statement: number; lock: number }[]>`
      SELECT extract(epoch FROM current_setting('statement_timeout')::interval)::float AS statement,
             extract(epoch FROM current_setting('lock_timeout')::interval)::float AS lock
    `
    if (!limits || limits.statement <= 0 || limits.statement > 3 || limits.lock <= 0 || limits.lock > 1) {
      throw new Error('Demo requires PostgreSQL statement and lock timeouts')
    }
    if (!result || result.unsafe) throw new Error('Demo requires a separate read-only PostgreSQL runtime role')
    const [integrity] = await probe.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS count FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
      WHERE n.nspname = current_schema() AND c.convalidated AND (
        (t.relname = 'Address_Applications' AND c.conname = 'Address_Applications_addressApplications_addressID_address_fkey' AND c.contype = 'f')
        OR (t.relname = 'Dumpster_Contract' AND c.conname = 'Dumpster_Contract_dumpsterContract_dumpsterID_dumpsterCont_fkey' AND c.contype = 'f')
        OR (t.relname = 'Rate' AND c.conname = 'Rate_exactly_one_contract_check' AND c.contype = 'c')
      )
    `
    if (integrity?.count !== 3) throw new Error('Demo requires the stage 6 integrity migration')
  } finally { await probe.$disconnect() }
}
