import { PrismaClient } from '@prisma/client'

// This isolated startup probe deliberately does not use or weaken the
// application read-only middleware. No raw SQL is exposed to resolvers.
export async function assertReadOnlyDatabase() {
  const probe = new PrismaClient()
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
    if (!result || result.unsafe) throw new Error('Demo requires a separate read-only PostgreSQL runtime role')
  } finally { await probe.$disconnect() }
}
