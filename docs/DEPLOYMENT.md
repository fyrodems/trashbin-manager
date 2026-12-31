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

Reapply the grants as migration owner after migrations and verify startup. Coordinate credential, configuration and compatible app revisions before rollout; never put the owner credential into the runtime.

Render Free may sleep after inactivity; the first visit may take roughly a minute. Neon Free has storage and usage limits. Neither service is guaranteed unlimited or indefinitely free.

## Security and scope

DEMO_MODE=true is required for public production startup. The database must contain the six canonical public role identities and may contain only the reserved synthetic fixture actors; additional actors never authenticate. Demo sessions are signed, cookies are HttpOnly and Secure in production, and GraphQL mutations are rejected at the HTTP boundary, with an independent read-only Prisma runtime guard. There is deliberately no public reset or shared-data write endpoint. Visitors browse real application views backed by a separate PostgreSQL database. The legacy authorization and password recovery code has not been fully audited for production use; do not enable production mode with real data.

The original SQL Server schema/migrations remain in server/prisma for reference. The active demo schema and baseline are under server/prisma/postgresql. Existing SQL Server records are not migrated.

Historical credentials and the former hardcoded email-provider key must be revoked by their owner if still active; removing them from current files does not remove Git history.

See the [security notes](SECURITY.md) for the controls and remaining production-readiness gaps.

## Local verification

The backend TypeScript build, frontend TypeScript check and client Vite bundle are independent commands. Run all three before releasing.

Use node scripts/smoke-demo.mjs with the server running. The check covers health, all six roles, authorization, logout, request validation and read-only protections. CI runs against a disposable PostgreSQL service and includes six browser dashboard/representative route smoke checks. Full navigation and legacy write workflows have not been exhaustively tested.

For browser smoke tests, install Playwright in an isolated development environment and run `node scripts/smoke-ui.cjs` while the app is running. Set `SMOKE_URL` to test a hosted deployment, and `CHROMIUM_PATH` to point to a compatible local Chromium if needed.

## Release runbook

For the existing synthetic demo only; do not change the runtime reader URL,
secrets, plan or database as part of this release.

1. Review the PR diff and wait for the full **Build and demo smoke tests**
   workflow to pass. Merge only the reviewed PR. Wait for a successful CI run
   on the **exact main commit** to be released; record its full SHA and CI URL.
2. In Render verify the linked GitHub repository is
   `fyrodems/trashbin-manager`, branch is `main`, source/root and build filters
   include the changed application, and Git provider access is still
   authorized. Prefer the auto-deploy mode **After CI Checks Pass** if
   supported by the existing service and integration, rather than deploying
   every push before verification. Check the Events/deploy list for that
   commit; if auto-deploy misses it, inspect integration authorization and
   any build filters. Do not reconnect or edit the wrong service.
3. Manual fallback: once CI on the exact commit is green, choose **Manual
   Deploy → Deploy a specific commit** in the existing web service and
   select that SHA. If only latest-commit deploy is available, first verify
   current main still equals the approved SHA. Do not redeploy an unverified
   newer commit. Wait for the specific deployment to become live; record its
   ID and commit. Do not treat build success alone as a live deployment.
4. Trigger GitHub Actions **Hosted demo verification** with the approved
   full SHA. It retries health for the Free-tier cold start, checks
   `X-Release-Commit` and runs the API smoke suite. Equivalently, on an
   authorized machine:
   ```sh
   export SMOKE_URL=https://trashbin-manager-demo-elss.onrender.com
   export EXPECTED_RELEASE_SHA=<full-verified-sha>
   node scripts/check-hosted-release.mjs
   node scripts/smoke-demo.mjs
   ```
   For targeted hosted UI verification use the pinned Playwright setup in
   [DEVELOPMENT.md](DEVELOPMENT.md), or record CI browser coverage separately.
   Confirm logout and role switch with a real browser. Do not claim exhaustive
   live UI coverage from an API run.
5. On failed deploy or smoke, keep the previous known-good service if Render
   has preserved it. If necessary use Render's rollback/redeploy of the last
   verified live SHA; confirm its deploy ID, health and API smoke. Keep the
   reader credential and rollback only to a compatible verified build. Never
   use owner credentials for serving public requests. Record failure, recovery and follow-up
   before another release.
6. In Render review health events, deployment-failure alerts and logs for
   fixed `demo_request` categories, 5xx/429 and latency. Review
   `demo_graphql_errors.internal` separately from expected denied queries.
   Enable Render failed-deploy notifications and GitHub Actions failure
   notifications in maintainer account settings. The daily hosted health
   workflow samples availability after cold-start grace; repeated failures
   or persistent 5xx/internal errors require investigation. Do not schedule
   frequent keep-alive traffic merely to avoid Free-tier sleep.

Release evidence: merged SHA and CI URL; Render settings and deploy ID;
actual deployed SHA; health/API result (including all six roles); browser
coverage and any observed limitations; rollback target. Do not check off
a release without collecting the evidence.

## Schema migrations

Pause automatic deploy before a migration/configuration transition that would allow incompatible code to start. Verify the isolated synthetic target and backup/restore point; test upgrade and rollback on a disposable database first. Check inconsistent contract communities, address owners and ambiguous rate parents before the integrity migration. Run `npm run db:deploy --prefix server` privately with the migration owner URL, reapply `server/prisma/postgresql/demo-runtime.sql`, verify reader privileges, integrity constraints and effective PostgreSQL timeouts. Do not proceed on failure. Coordinate exact-SHA rollout and rollback with the schema version; keep the owner credential outside Render. [Historical migration detail](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE6.md).

## Portfolio fixture enrichment

1. On a dedicated, migrated and baseline-seeded synthetic DB, run baseline CI plus enriched integrity/idempotency, scope and browser tests.
2. Deploy compatible code and verify exact SHA and all six roles before adding enriched fixture identities. Older pre-enrichment builds reject those identities.
3. Take a verified backup/restore point within the free quota; rehearse on an isolated DB. Using the owner credential, run `DEMO_MODE=true npm run demo:seed:portfolio --prefix server`. The seed is guarded, transactional and additive, not a reset. Never put owner credentials on Render.
4. Verify counts, rerun safely if necessary, use `SMOKE_EXPECT_PORTFOLIO=1 node scripts/smoke-demo.mjs`, inspect six dashboards and cross-scope denials. Runtime grants remain read-only.
5. Rollback uses a compatible build or separately authorized restore before reverting to a pre-enrichment startup guard. No ad hoc deletion.

## Operational notes

Render has repeatedly missed CI-gated automatic deploys with `autoDeployTrigger=checksPass`. Inspect events and integration/check visibility; do not reconnect credentials or alter settings implicitly. Trigger the exact verified SHA only when there is no active/queued deploy. Manual Hosted demo verification includes representative browser reads; run hosted checks sequentially to respect the limiter. Record the CI/deploy/health/API/UI evidence and rollback target in the release PR. [Last verified release](STABILITY.md).

## Planned sandbox deployment

[Stage 8](STAGE8.md) will need a separate approved provisioning, migration and rollback procedure for the writable sandbox pool. Until those controls pass, operate this read-only topology unchanged. Do not repurpose the current reader or connect the seed/migration owner to the public API.

## Stage 8B: do not deploy the local prototype

`SANDBOX_POC=true` is intentionally rejected in production or Render. Do not set it in the hosted environment. The existing master remains read-only. The separately authorized Free Neon project `trashbin-manager-sandbox` (`small-cell-18337292`) contains two SQL-only proof databases with independent grants and identical synthetic snapshots; it is not connected to Render.

The hosted SQL proof is recorded in [Stage 8](STAGE8.md#pr-b--approved-neon-sql-proof-2026-12-30). For a reproducible release, create a fresh synthetic CI fixture using the repository migrations and both seeds, then export it once with direct pg_dump and restore to two isolated empty databases with verified migration metadata. Do not independently reseed randomized credentials. Apply slot grants/functions after restore, omitting the local clone reader grants when the reader does not exist. Rehearse on separate disposable targets, never overwrite current proof or live without explicit authorization. Do not use the hosted master as a writable source, widen the reader role, or use paid upgrades/keep-alives. Verify direct and pooled behavior, independent database-level CONNECT/role denials, reset fingerprint/fencing and actual storage/compute/egress/cold-start headroom; defer changes to Render until final E exact-SHA release authorization.

### Refreshing the expanded portfolio fixture

The enlarged waste fixture is additive (7,095 extra readings). After the UI/report
branch passes CI and is merged, rehearse the seed on a fresh isolated database and
rerun the guarded portfolio seed against the dedicated read-only demo master with
the offline owner credential. The report layer rolls only reserved portfolio
readings forward relative to UTC today, without altering persisted timestamps.
The old fixture remains compatible until enrichment.

For sandbox slots, do **not** seed an active slot or update `sandbox_fixture`
independently. Provision the same new canonical fixture into replacement slots
using the Stage 8 release procedure, verify identical fingerprints, and switch
only after acceptance. Existing immutable snapshots remain valid with the
report-only date rebasing, but do not gain the additional rows until replaced.
