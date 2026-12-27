# Stage 3 — modernize and harden the synthetic demo

## Scope and acceptance

Continue stage 2 without enabling legacy writes or processing real data.

1. Replace the unsupported Vite/GraphQL code-generation and Apollo Server 4 stacks, remove the redundant Ant Design Plots/G2Plot stack, regenerate GraphQL artifacts and keep lockfile installs reproducible.
2. Provision runtime-only PostgreSQL privileges, keep migration/seed separate, refuse startup with a writable runtime identity and test both authorization barriers.
3. Enforce bounded resident-search pagination, a fail-closed top-level Prisma read cap and aggregate traffic/concurrency budgets. Log only endpoint category, status and duration.
4. Verify builds, regeneration, six role API/UI checks, cross-scope write blocking, traffic limits and isolated database permissions.

## Implementation and operational decisions

- Vite 7 and React plugin 5 need Node 20.19+ or 22.12+; CI remains on Node 22. TypeScript 5.9 and newer Sass support the updated build. Existing Chart.js powers the donut, bar and line reports; category colors and unit controls are preserved. No new chart engine.
- Apollo Server 5 uses the Express 4 integration package; Express remains on 4 to avoid combining an unrelated HTTP framework migration.
- Resident search uses an ordered offset/limit query, max 100 results per page and offset 10,000. The client requests 25 per page. Other top-level unpaginated Prisma list queries exceeding 1,000 rows fail instead of returning misleading partial aggregates. Nested relations and aggregate query costs still require dedicated limits before production.
- In-process budgets: login 30 requests/client/minute and 180 globally; GraphQL 600/client/minute and 1,800 globally. Limit active HTTP requests to 8 and 16 respectively, with capped client state. Return 429 and Retry-After. Counters reset on restart and do not coordinate across instances; aborted HTTP requests may still have ongoing DB work. Render's single proxy hop is trusted only on Render. A distributed/edge limiter and DB timeouts are future infrastructure work.
- No live deployment is changed by this PR. **Do not merge with Render auto-deploy enabled until the reader credential has been provisioned and the deployment transition is coordinated.** See DEPLOYMENT.md. The start command no longer migrates or seeds. DB privilege checks fail closed even in local demo mode.
- Legacy non-demo mutation authorization remains unreviewed; regression coverage verifies demo blocking of representative mutation workflows, not successful writes. Real-data deployment stays forbidden.

## Verification

Run the CI workflow against a disposable PostgreSQL 16 instance. It builds, regenerates and checks the GraphQL types, verifies rate limiter behavior, migrates/seeds twice, provisions a read-only role, tests the independent DB and Prisma barriers, then runs the API and Chromium smoke suite. The automated test process never contacts the hosted demo.

### Dependency audit snapshot (2026-12-27)

| Scope | Stage 2 | Stage 3 |
| --- | ---: | ---: |
| Client, production tree | 3 high | 0 |
| Client, full tree | 64 (2 critical) | 14 (12 high, 2 moderate, 0 critical) |
| Server, production tree | 5 | 1 high |
| Server, full tree | — | 6 (3 high, 2 moderate, 1 low, 0 critical) |

The two critical development findings are removed (Vite 7 and patched shell-quote).
Codegen uses CLI 6 / client preset 5 because preset 7 removes full-schema type
exports extensively used by the legacy client; regenerating with it fails
typechecking. A forced GraphQL Tools override also failed initialization,
so it is not included. Complete the operation-only type migration separately.
Apollo 5 still restricts its GraphQL Tools dependency to a range affected
by a high advisory; no unsupported override is shipped. Keep code generation
restricted to trusted local inputs and do not expose the development server.

The frontend and backend builds, typecheck, codegen, independent PostgreSQL
permission checks, and six-role API suite were exercised locally. The
first browser pass exposed an overly restrictive per-client rate budget;
the limit was adjusted from 300 to 600/minute for the combined API/UI suite.
CI must pass after this final adjustment. No live credentials or fixtures
were used. Local development used Node 24, PostgreSQL 16.16 and an isolated
Chromium installation; CI verifies the supported Node 22 configuration.
