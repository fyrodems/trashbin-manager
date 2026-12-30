# Development guide

This guide is based on the checked-in source and package manifests. Local startup, six role API checks and the six dashboard smoke views were verified against an isolated PostgreSQL instance.

## Prerequisites

- Node.js 22 and npm (CI uses Node 22; the Render blueprint pins the runtime).
- A dedicated PostgreSQL development database.
- Git.

## Install dependencies

```sh
git clone https://github.com/fyrodems/trashbin-manager.git
cd trashbin-manager
npm ci --legacy-peer-deps
npm ci --prefix client --legacy-peer-deps
npm ci --prefix server
```

## Environment configuration

The server validates these variables in [env.ts](../server/env.ts). Create a local server environment file and keep it outside version control.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Prisma PostgreSQL connection string |
| ACCESS_TOKEN_SECRET | Secret for signing access tokens |
| ACCESS_TOKEN_EXPIRES_IN | Access-token lifetime |
| REFRESH_TOKEN_SECRET | Secret for signing refresh tokens |
| REFRESH_TOKEN_EXPIRES_IN | Refresh-token lifetime |

Use separate, strong secrets and a non-production database. Check Prisma's PostgreSQL connection string format and the token helpers when selecting values.

## Database initialization

From the server directory, validate the schema and generate the client:

```sh
cd server
npx prisma validate --schema prisma/postgresql/schema.prisma
npm run db:generate
npx prisma migrate status --schema prisma/postgresql/schema.prisma
```

Review the migration history before running migrations against a disposable development database. `npm run seed` is now an alias of the guarded `npm run demo:seed`; it no longer runs `prisma db push`. The archived SQL Server seed contains destructive operations and is disabled unless explicitly enabled for a non-demo development environment. Never run it against production or shared data.

## Available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| Root | npm run dev | Runs client and server concurrently |
| Root | npm run prod | Starts the compiled server serving the bundled client |
| Client | npm run dev | Vite development server |
| Client | npm run build | Vite production bundle (typecheck is separate) |
| Client | npm run typecheck | Strict TypeScript validation |
| Client | npm run preview | Preview the built client |
| Client | npm run codegen | Regenerate GraphQL types |
| Server | npm run dev | nodemon and ts-node development command |
| Server | npm run build | TypeScript compilation |
| Server | npm run start | Starts the expected compiled entry point |

## Current demo implementation

The missing Vite, GraphQL client, authentication client and server entry point are restored. Demo builds use the new PostgreSQL schema in `server/prisma/postgresql` and preserve the original SQL Server files as historical references.

Use `npm run db:generate`, `npm run db:deploy`, and `npm run demo:seed` from server, with DEMO_MODE=true and an isolated PostgreSQL database. The old seed script is not used. See [deployment](DEPLOYMENT.md) for the full setup.

The frontend bundle runs via Vite, while `npm run typecheck` independently checks TypeScript. The backend build performs TypeScript compilation. The original password-based login is not enabled for public demo.

## Verification checklist

- Install dependencies from the lockfiles.
- Validate the Prisma schema and inspect migration state.
- Check the restored entry points and configuration.
- Build client and server independently.
- Verify demo login, logout, role-specific reads and forbidden operations.
- Treat token renewal and legacy write workflows as a separate non-demo integration project; they are not public-demo acceptance tests.

See [architecture](ARCHITECTURE.md) for the code map and [workflows](WORKFLOWS.md) for functional scenarios.

## API and browser regression tests

The CI job uses a temporary PostgreSQL 16 service, migrates it, seeds it
twice (to check that the synthetic fixtures are idempotent), starts the
bundled application, and runs both smoke scripts. It never uses the hosted
demo database. The API smoke asserts the six role identities, namespace and
resource authorization, demo read-only restrictions, malformed request
rejection and login/logout cookie behavior. The browser smoke visits all
six dashboards, follows representative role-specific menu links, verifies
seeded data, checks direct navigation to a forbidden role's route, and
verifies logout and subsequent anonymous route protection.

Run the suite locally only against an isolated, seeded demo instance:

```sh
# Start the application after building, migrating and demo-seeding it.
node scripts/smoke-demo.mjs

# Playwright is a pinned CI tool, separate from runtime dependencies.
SMOKE_TOOLS="$(mktemp -d)"
npm install --prefix "$SMOKE_TOOLS" --no-audit --no-fund --save-exact playwright@1.62.1
"$SMOKE_TOOLS/node_modules/.bin/playwright" install chromium
NODE_PATH="$SMOKE_TOOLS/node_modules" node scripts/smoke-ui.cjs
```

Set `SMOKE_URL` if the isolated application uses a different origin, and
`CHROMIUM_PATH` to an existing compatible Chromium executable if needed.
The default target is `http://127.0.0.1:4000`. These regression checks do not
certify production write workflows or replace a full authorization audit.

## Local read-only runtime

Use Node 22.22+ and npm. For a disposable demo create and seed with an owner connection, then provision `trashbin_demo_reader` using [the deployment guide](DEPLOYMENT.md). Set DATABASE_URL to the reader URL before starting the server or invoking `node scripts/smoke-db.cjs`. Startup rejects writable credentials. Do not use any hosted database for DB regression tests.

After server schema generation, run `npm run codegen --prefix client` and commit the regenerated GraphQL artifacts. CI checks the artifacts against regeneration. Run `node --test scripts/test-demo-traffic.cjs` after the server build.

## Architecture and build checks

GraphQL client code uses the generated operation types from `client/src/gql/graphql.ts`; the former hand-maintained DocumentNode directories were removed. Keep named operations in named `graphql` template-literal calls so codegen and the Vite optimizer can locate them. Run `node --test scripts/test-demo-traffic.cjs scripts/test-waste-reports.cjs` after the backend build and `node scripts/check-client-bundle.cjs` after the client build. The Stage 7D bundle check reads Vite’s manifest and walks transitive static imports, measures raw and gzip bytes, and gates entry, largest initial chunk and representative route closures. For a historical build produced with `--manifest`, use `BUNDLE_REPORT_ONLY=1 node scripts/check-client-bundle.cjs path/to/dist`. Route closure is not network transfer. Use Node 22.22+ (CLI 8/preset 7 require at least 22.18).

## Session and release regression checks

The same `scripts/smoke-ui.cjs` now tests failed logout recovery, pending
requests, cookie removal and role switching within the same tab, plus
reload and anonymous protected-route checks. Run it with the pinned
Playwright version above; CI performs the isolated browser checks even if
the local browser is unavailable. The server unit suite also checks
sanitized HTTP and GraphQL telemetry. For hosted health and exact release
identity use the [release runbook](DEPLOYMENT.md#release-runbook).

### Portfolio demo fixtures

After the baseline seed, run `DEMO_MODE=true npm run demo:seed:portfolio` in `server` against an isolated synthetic database with owner credentials. To run the enriched smoke suite, set `SMOKE_EXPECT_PORTFOLIO=1` for `scripts/smoke-db.cjs`, `scripts/smoke-demo.mjs` and `scripts/smoke-ui.cjs`. CI first runs Stage 6 integration tests on the baseline, then tests enrichment and reruns the role smoke suite on the enriched database. The seed adds reserved fictional IDs and preserves existing timestamps and rows on rerun; it is not a reset. Waste reports rebase the reserved synthetic portfolio IDs against the current UTC day, using the original fixture anchor; ordinary records and sandbox writes retain their actual dates. No scheduled database writes are needed. The enriched profile contains 156 synthetic users (six selectable), five communities, 44 shelters, 219 cards, 810 rates and 11,907 readings. Run `node scripts/test-demo-portfolio.cjs` as part of isolated CI to verify exact counts, idempotency and relationships. See [historical fixture detail](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE6.5.md).

## Frontend verification

Run `node --experimental-strip-types --test scripts/test-stage7b-design.cjs scripts/test-stage7e-unit.cjs` for shared tokens, formatters, status presentation, filtered pagination and raw fraction aggregation. Existing unit and integration suites remain mandatory. Use the same pinned Playwright as above plus `@axe-core/playwright@4.10.2` for `node scripts/test-stage7d-ui.cjs`.

`node scripts/test-stage7e-ui.cjs` covers all six roles, selected read workflows, desktop and mobile routes, history, filter controls, disabled writes and controlled read-failure recovery. It executes against the baseline before enrichment and again on the enriched profile in CI, with reader credentials. The public-host mode skips artificial request failures. Install dependencies in the isolated tools directory, not the application runtime. `SCREENSHOT_DIR=docs/screenshots` captures real JPEGs (1280×800 desktop, 390×844 mobile); use only fictional fixture data. CI stores a short-retention screenshot artifact.

For exact comparable artifact measurements: `node scripts/check-client-bundle.cjs`. `node scripts/profile-stage7d.cjs` measures first/repeat navigation, transfer, GraphQL operations and browser lab metrics on an isolated seeded runtime. Lighthouse requires a separately pinned compatible CLI/browser; compare the same machine, fixture state and throttling preset. Do not claim real-device or field metrics from viewport emulation.

For upcoming sandbox/write tests, use disposable databases only and follow [Stage 8](STAGE8.md). The public read-only smoke tests retain their existing purpose until a coordinated release.

## Stage 8A audit coverage

Run `node --test scripts/test-stage8a-audit.cjs` from the repository root to reconcile the mutation/query source inventory against [the living workflow register](WORKFLOWS.md#stage-8a--audited-operation-register). It needs only Node, not a running service or database. It checks inventory coverage and the unexported duplicate; it does not prove permissions or runtime behavior. Update the register and the planned test contract as commands evolve in B–D; keep the existing full regression suite mandatory before deployment.

## Stage 8B disposable sandbox prototype

Never point the prototype or provisioning script at a hosted database. Use a fresh loopback PostgreSQL cluster with an owner test URL named `trashbin_demo`, baseline and portfolio fixtures, and the existing `trashbin_demo_reader` role. Follow the normal disposable migration/seed/reader instructions above. The provisioning script validates exact owner and DB names, requires explicit `SANDBOX_POC=true` and refuses production. It creates two databases and six non-owner roles, clones the local fixture and installs slot-local reset/lease SQL. It intentionally fails if the databases/roles already exist; do not use destructive retries on a shared cluster.

After the server build:

```sh
# DATABASE_URL must be the disposable local postgres owner's URL for trashbin_demo.
# The reader password in this test harness is ci-reader-only (CI-only fixture).
export SANDBOX_POC=true
node --test scripts/test-stage8a-audit.cjs scripts/test-sandbox-config.cjs
node scripts/provision-sandbox-poc.cjs
node scripts/test-sandbox-poc.cjs
```

The test launches the compiled API on 127.0.0.1:4018, executes real GraphQL reads and the isolated technical write probe, restarts the server, attempts cross-slot connections and stale credentials, tests both expiry dimensions and failure quarantine, and checks exact reset and slot connections. It intentionally corrupts one slot at the end; discard the **entire disposable cluster** after testing. CI uses PostgreSQL 16 and actual psql; local testing used PostgreSQL 16.16 plus a local pg client shim for psql. The probe is not part of the production schema/API, nor a supported product workflow. Current UI remains read-only; C/D/E will add reviewed commands and controls.

For local manual requests, the API expects same-origin JSON POST at the specific loopback port. GET /api/demo/status is passive; POST /api/demo/start, /login, /reset, /release and /api/auth/logout manage the workspace (logout retains lease but invalidates role). GraphQL is still read-only and requires a lease-bound role token when the sandbox session cookie exists. All role tokens and cookies are server-issued; no schema/slot IDs in responses. The POC refuses Render/production and remote DB URLs.


### Read-only Neon connection checker (separate project only)

The approved hosted SQL proof exists in `trashbin-manager-sandbox` (see the [evidence](STAGE8.md#pr-b--approved-neon-sql-proof-2026-12-30)). From a trusted environment with outbound Postgres access, supply six non-owner connection URLs (`SANDBOX_SLOT_{1,2}_{RUNTIME,CONTROL,RESET}_URL`) from the Neon console/secret manager; never put them in committed files, chat, logs or the Render master environment. Direct or pooled URLs are accepted only for the exact isolated proof endpoint with matching role and database; the checker normalizes and tests both variants, using one connection per check. Run `node scripts/check-sandbox-neon.cjs` after the server build. It checks read-only transaction routing and cross-slot CONNECT privilege, logs sanitized results and exits nonzero on any failure. No data or lease is modified. Actual application traffic, concurrent workload and egress tests are still required for release. See the [Neon connection pooling guide](https://neon.com/docs/connect/connection-pooling).
