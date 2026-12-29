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

## Release runbook (Stage 5)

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
   verified live SHA; confirm its deploy ID, health and API smoke. Stage 4
   did not emit the SHA header: verify rollback SHA directly in Render and
   omit EXPECTED_RELEASE_SHA for smoke on that older release. Keep the
   reader credential; never roll back to the old migration-at-start Stage 2
   process using owner credentials. Record failure, recovery and follow-up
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
Stage 5 without collecting the evidence.

## Migration prerequisite (Stage 6)

Unlike Stage 5, Stage 6 requires a database schema upgrade. Do not merge
while Render auto-deploy can publish a build against the old schema:
startup rejects missing integrity constraints. On the authorized isolated
synthetic Neon branch, first verify the target and backup/restore point,
check for mismatched contract communities, address owners and ambiguous
rates, then run `npm run db:deploy --prefix server` with the migration
owner URL in a private environment. Reapply
`server/prisma/postgresql/demo-runtime.sql` as owner and confirm reader
privileges. Use the existing reader URL only for runtime; the app adds
PostgreSQL timeout options itself, verifies their effective values at
startup, and limits its connection pool. Provider support for the options
must be confirmed by actual deployment health. Do not proceed if migration
or verification fails. Follow the Stage 5 runbook for exact-SHA deploy,
main CI and smoke; rollback app to Stage 5 if necessary. See
[STAGE6.md](STAGE6.md) for details.

## Optional portfolio enrichment (Stage 6.5)

Follow the ordered and snapshot-protected procedure in [Stage 6.5](STAGE6.5.md). Deploy the compatible build before running the owner-only portfolio seed; never start the old Stage 6 build on an enriched database. The runtime remains strictly read-only.

## Stage 7 final portfolio release

No migration, seed write, snapshot or configuration change is needed for PR E. Use the existing Render service and reader credential. Confirm PR and exact `main` CI, then check whether the CI-gated auto deploy actually started. PRs A–D repeatedly required a manual trigger even though Render reports `autoDeploy=yes`, `autoDeployTrigger=checksPass`; root cause is not confirmed. Inspect Render deploy events and connected GitHub integration/check visibility when a maintainer next reviews it; do not reconnect credentials or alter settings implicitly. If the event is missed, trigger once after confirming exact main SHA and no active/queued deploy. Do not duplicate an active automatic deployment.

Once Render is `live`, verify the exact health SHA, six API roles, demo guards and cross-role isolation. The manual `Hosted demo verification` workflow also executes `scripts/test-stage7e-ui.cjs` with Playwright for representative hosted UI read workflows (no injected failures or mutation requests); scheduled checks remain health-only, not a keep-alive. Perform hosted checks sequentially to respect the demo limiter. Record the merge SHA, CI run, deploy ID, health, API and UI tests in the final PR conversation, linked from STAGE7, along with any limitations. Deployment rollback target is the preceding verified D commit.
