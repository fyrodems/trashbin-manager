# Portfolio demo deployment

## Architecture

One free Render Web Service serves both the Vite bundle and Express GraphQL API on the same origin. Use a separate Neon Free PostgreSQL database for synthetic fixtures, never the existing SQL Server or real user data. Vercel is not needed for this topology.

## Provisioning (requires hosting account access)

1. Create a new Neon Free project named trashbin-manager-demo. Do not copy production data into it.
2. Connect Render to this GitHub repository. Import the root render.yaml blueprint on the Free instance plan.
3. Enter the direct (non-pooled) Neon PostgreSQL connection string as DATABASE_URL when prompted. Keep it secret. Render generates separate access and refresh token secrets.
4. Confirm that the service plan is Free before deploying. The build compiles both packages; startup applies the PostgreSQL baseline and inserts six synthetic roles and example records.
5. Verify /api/health and select each role at /login. Run node scripts/smoke-demo.mjs locally with SMOKE_URL set to the public base URL.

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
