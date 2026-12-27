# Portfolio demo deployment

## Architecture

One free Render Web Service serves both the Vite bundle and Express GraphQL API on the same origin. Use a separate Neon Free PostgreSQL database for synthetic fixtures, never the existing SQL Server or real user data. Vercel is not needed for this topology.

## Provisioning (requires hosting account access)

1. Create a new Neon Free project named trashbin-manager-demo. Do not copy production data into it.
2. Connect Render to this GitHub repository. Import the root render.yaml blueprint on the Free instance plan.
3. Using the **migration owner** connection string (direct, not pooled), from the server directory run `npm ci`, `npm run db:generate`, `npm run db:deploy` and `DEMO_MODE=true npm run demo:seed`. Keep this credential outside the Render runtime.
4. On the dedicated synthetic DB create a SQL login role named `trashbin_demo_reader` with a strong unique password, no owner/admin role membership and no elevated role flags. Run `server/prisma/postgresql/demo-runtime.sql` as the migration owner after migrations. Use a SQL-created role rather than a provider-admin role. If public schema write access is inherited via PUBLIC, the startup check fails; remove that access on this dedicated DB only after checking other users.
5. Enter the **reader** PostgreSQL connection string as DATABASE_URL on Render; use the standard PostgreSQL connection URL with SSL required. Render generates separate token secrets. Confirm the service plan is Free. Startup refuses writable credentials and no longer performs migrations or seeds.
6. Verify /api/health and select each role at /login. Run node scripts/smoke-demo.mjs locally against an explicitly authorized demo.

For an existing Stage 2 deployment, pause automatic deploys before changing configuration. Prepare the reader first, then deploy Stage 3 with the reader credential and runtime-only start command together. Do not start Stage 2 using the reader (its old startup runs migrations/seeding). Reapply the grants as migration owner after future migrations and verify startup. To roll back, coordinate the previous build and its configuration; never put the owner credential into a Stage 3 runtime.

Render Free may sleep after inactivity; the first visit may take roughly a minute. Neon Free has storage and usage limits. Neither service is guaranteed unlimited or indefinitely free.

## Security and scope

DEMO_MODE=true is required for public production startup. The database must contain exactly the six synthetic role accounts. Demo sessions are signed, cookies are HttpOnly and Secure in production, and GraphQL mutations are rejected at the HTTP boundary, with an independent read-only Prisma runtime guard. There is deliberately no public reset or shared-data write endpoint. Visitors browse real application views backed by a separate PostgreSQL database. The legacy authorization and password recovery code has not been fully audited for production use; do not enable production mode with real data.

The original SQL Server schema/migrations remain in server/prisma for reference. The active demo schema and baseline are under server/prisma/postgresql. Existing SQL Server records are not migrated.

Historical credentials and the former hardcoded email-provider key must be revoked by their owner if still active; removing them from current files does not remove Git history.

See the [security notes](SECURITY.md) for the controls and remaining production-readiness gaps.

## Local verification

The backend TypeScript build, frontend TypeScript check and client Vite bundle are independent commands. Run all three before releasing.

Use node scripts/smoke-demo.mjs with the server running. The check covers health, all six roles, authorization, logout, request validation and read-only protections. CI runs against a disposable PostgreSQL service and includes six browser dashboard/representative route smoke checks. Full navigation and legacy write workflows have not been exhaustively tested.

For browser smoke tests, install Playwright in an isolated development environment and run `node scripts/smoke-ui.cjs` while the app is running. Set `SMOKE_URL` to test a hosted deployment, and `CHROMIUM_PATH` to point to a compatible local Chromium if needed.
