# Stage 6 — backend boundaries, data integrity and scalability

Scope: the existing synthetic, read-only portfolio demo. Stage 6 does not enable writes, real data, password recovery or resident search for associations. Stage 8 remains a separate authorization/security decision.

## Query contracts and implementation

| Read | Scope and behavior |
| --- | --- |
| Official selected resident | Roles 5/6; resident role 4; at least one active address in the official's active communities. Scope target in the DB before retrieving its public profile. Addresses and user contracts are scoped to those communities. Cards are owned by the selected resident; only active, scoped shelters are exposed. Rented-card contracts require active rental to the target, active scoped shelter, and matching contract/shelter community. PINs remain redacted. Rates map by actual waste type IDs (paper 11, bio 12, plastic 13, glass 14, mixed 15). |
| Pending applications | Roles 5/6. Address request's destination community is authoritative, so new residents without an existing address are not excluded. Card and personal-data requests require active address membership; cards additionally require a scoped shelter. Dumpster requests require scoped shelter, applicant with active/pending scoped address, and owned/rented card. New-user requests require status 3 and active/pending address in scope. Database predicates exclude unrelated users before assembly. |
| Archive | Roles 5/6; reviewer is an official currently in scope, plus application community/shelter/applicant checks as appropriate. Card applications require a scoped shelter; dumpster application card ownership/rental is verified. Historical membership and card ownership at the review instant are unavailable, so current relationships may omit historical records rather than broaden access. |
| Company and resident waste reports | Existing Stage 4 identity and ownership rules, DB aggregates, stable waste category IDs and rejection above 5,000 groups. Group cap limits returned groups, not work done before grouping. Indexed access and statement timeout now bound underlying work for demo. |

Selected resident, all five pending application reads and the archive are now focused service functions. Public user projections omit password, recovery token and PIN instead of retrieving them in these services. Map/set joins eliminate repeated full-list scans. All six demo roles retain existing schema/UI behavior.

### Limits

- Existing list queries remain backward compatible and deterministic by primary key in the refactored services. Complete snapshots use a 100-row sentinel (fetch 101, reject if more than 100). Refactored cards also cap serialized link IDs at 100 and 2,000 characters, and selected-user repeated nested expansion at 1,000 records. Legacy lists elsewhere retain the 1,000-root-row guard. The two resident contract includes fetch at most 101 rates per contract and reject overflow.
- Selected-user address data supports explicit pagination using `result(props: { users_ID: ..., addressLimit: 1..100, addressOffset: 0..10000 })`. Offset requires a limit. Omitting both returns a complete bounded address snapshot, never an implicit truncated page. Other nested lists remain complete-or-error until normalized relations and corresponding pagination UX are implemented. The explicit page does not alter authorization or any other list.
- GraphQL guard: existing depth/selection/alias limits; each GraphQL request additionally has 64 Prisma calls, 12,000 returned array entries (including nested lists) and a 10-second admission window for further DB calls. This is a logical operation budget, not an exact SQL statement count or hard end-to-end cancellation timer. In-flight SQL is bounded by PostgreSQL's 3-second statement timeout and 1-second lock timeout; Prisma pool waits at most 5 seconds and uses at most five connections per process. Startup independently verifies timeout settings and integrity constraints. Prisma startup options are verified against PostgreSQL 16; provider compatibility must be verified on the live service before acceptance.
- Out-of-range values and relation overflow reject rather than silently truncate totals or full views. Partial GraphQL data accompanied by an error is not a successful complete result. Existing per-process HTTP request/concurrency budgets remain.

### Distributed traffic decision

Keep a single demo instance and the current bounded local limiter plus connection pool, query and statement budgets. Scaling to multiple replicas would multiply local limits and DB connection consumption, and a disconnected client can leave already-started DB work until statement cancellation. Before horizontal scaling, introduce a shared atomic token bucket (per client plus global) and shared admission/concurrency leases, expiry/recovery, trusted proxy normalization, a bounded queue and fail-closed behavior if the limiter is unavailable. Test with two instances and controlled bursts. No paid infrastructure, external KV or multi-replica deployment is introduced now. This is a deliberate portfolio-demo decision, not a production DDoS guarantee.

## PostgreSQL migration

`20261228000000_backend_boundaries` creates 17 ordinary query indexes and two composite unique indexes, replaces two FKs with composite FKs (shelter/contract community; address application/address owner), and adds a CHECK requiring exactly one contract parent for rates. Migration is transactional with a 5-second lock timeout; existing inconsistent rows cause it to abort rather than being silently rewritten. Address changes may legitimately move communities, so the address-application FK checks owner, not destination community.

The legacy semicolon-separated card/shelter links, card rental history, community/municipality consistency and historical waste/card relationship rules still lack fully normalized constraints. Current service filters are not a substitute for relational normalization, tenant RLS, or a full write authorization audit. No automatic data repair or destructive migration is included.

### Local query plan sample (PostgreSQL 16.16)

Reproduce with `DEMO_MODE=true DATABASE_URL=<disposable owner URL> node scripts/profile-backend.cjs`. Adds 10,000 synthetic addresses and 20,000 waste readings in a rolled-back transaction. EXPLAIN ANALYZE BUFFERS compares actual index selection with *forced sequential scan* on the same dataset; this is not historical before/after or hosted performance.

| Representative query | Indexed plan time | Forced sequential time | Shared buffer hits (indexed / sequential) |
| --- | ---: | ---: | ---: |
| Selected-resident scoped addresses (1 result) | 0.052 ms | 1.101 ms | 5 / 115 |
| Resident 30-day grouped waste (20 results) | 0.070 ms | 2.641 ms | 6 / 168 |

Both used the intended scope index. Results depend on distribution, hardware, cache and query shape. A large tenant/date range can still aggregate many rows before the limit; report-range policies and scale benchmarks are future work.

## Verification and release

- Local upgrade: applied initial migration to a disposable PostgreSQL 16.16 DB, seeded six roles, applied Stage 6 migration and seeded again. New test suite exercises both official roles, four denied roles, cross-community resident and card scopes, invalid ownership, archive scope, overflow and explicit address paging, invalid composite foreign keys, exclusive contract rates, per-request budgets, and actual cancellation of a 5-second test query at approximately 3 seconds. Fixtures roll back.
- CI additionally runs clean install, builds, generated client check, typecheck, bundle budget, owner-side integration tests, then independently verifies read-only grants and executes six-role API/Chromium smoke. See PR checks for actual results; local tests alone are not release approval.
- The Stage 6 migration must be applied using an authorized migration owner **before merging/deploying** on the existing synthetic Neon DB. Verify target, back up/branch according to provider plan, preflight constraint failures, apply checked-in migration with Prisma, reapply reader grants and verify runtime timeout/constraint probe. Never provide the migration-owner URL to Render or log it. Do not manually mark Prisma migration applied without accurately tracking the exact migration and checksum.
- Follow the Stage 5 release runbook for main CI, exact Render SHA, hosted health and API. If runtime startup is incompatible, retain/rollback to Stage 5; the additive indexes and strengthened constraints can remain on the synthetic DB. Database rollback requires separately reviewed recovery if needed.

Status: implementation and isolated tests; live migration, merge, CI and hosted evidence must be verified separately. This does not certify legacy writes or production readiness.
