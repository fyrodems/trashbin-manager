# Stage 8 — Interactive Demo & Functional Restoration

**Status (2026-12-30): PR A and B merged; local interactive command implementation for six roles and UX preview in PR C/D/E work. Public runtime remains read-only; hosted and remaining workflow acceptance gates pending.**

## 1. Goal and boundaries

Restore the actual business operations of all six roles, with genuine PostgreSQL writes, without allowing visitors to damage the default demo or other visitors' data. The existing public deployment remains synthetic and read-only until the sandbox is implemented, audited, tested and released. Stage 7 is complete for its portfolio scope; see [Stability](STABILITY.md) for the verified baseline.

Keep React/TypeScript/Vite, Apollo/GraphQL/Nexus, Express, Prisma and PostgreSQL. Reuse the current UI and business model, not a localStorage imitation or a full multi-tenant rewrite. The current Render Free service remains the only web service. Keep the existing Neon Free project as a protected read-only master/fallback and provision a second Neon Free project for a bounded, reusable pool of isolated sandbox databases or schemas. Decide the precise isolation/storage/reset implementation in PR B based on a proof of concept; do not create a Neon branch per visitor. No real data, original SQL Server integration, paid service, automatic paid upgrade, or live external side effect is in scope. Real-data production readiness is a separate, unapproved project.

## 2. Target experience

- Start an independent anonymous demo workspace, select one of the six canonical synthetic identities without credentials, and use the normal forms and actions. Role switches and reloads stay in that workspace and keep committed changes.
- Example: resident submits a card request, official in the same workspace reviews it, resident returns and sees the decision. A separate visitor sees the unchanged starting state.
- Clearly show active/read-only mode, time remaining, start/reset demo and role selection; no claim of success on failed or unavailable writes. Reset requires confirmation and only affects the current workspace.
- New/reused workspaces restore the same versioned enriched fixtures, including all six login identities, relationships and business data. Freeze the fixture reference/anchor for a given release (or explicitly define deterministic relative-date handling); do not use the additive seed alone as a reset.
- Keep existing responsive UI, accessibility, scoped reads, GraphQL codegen, query budgets and role/menu behavior. Previously disabled workflows become available only when their backend capability is approved.

## 3. Sandbox architecture

```mermaid
flowchart LR
    A[Browser] --> R[Existing Render Free API and UI]
    R --> S[Server-side session and lease manager]
    S --> M[(Read-only master / browse fallback)]
    S --> P[Bounded sandbox pool in separate Neon Free project]
    P --> D1[(Slot 1)]
    P --> D2[(Slot 2)]
    P --> DN[(Up to 5 slots initially)]
    F[Versioned synthetic fixture and reset process] --> P
```

A session is distinct from the chosen role. Persist leases and expiration in PostgreSQL so Render sleep/restarts do not lose the workspace. Bind the signed role token to the active lease/generation, derive the DB target server-side, and never trust a client-supplied slot/database/schema name. Refactor request context/auth and audit direct global Prisma imports; all workspace reads and writes must use the same validated request-specific target. No global mutable client selector.

Use preprovisioned isolated slots with independent least-privilege runtime credentials; demonstrate cross-slot denial directly at the DB layer. Use separate owner/migration and reset privileges, never an owner credential for normal request execution or the master reader. Restrict reset to fixed validated synthetic slots; no arbitrary SQL/DDL endpoint. Scope admin access to the assigned workspace. Keep canonical demo identity selection server-controlled; created accounts are synthetic and not new public login identities. Protect canonical roles and reference data required to operate the demo.

Atomic slot acquisition and lease generation prevent duplicate allocations and stale-token reuse. Reset/expiry must fence or drain in-flight work, invalidate old tokens and clear Apollo/identity state before a slot is reassigned. A reset failure quarantines the slot; do not return it to the pool until integrity and fixture fingerprint checks pass. Master access remains read-only at HTTP, Prisma and DB levels. Use bounded connection pools across all slots, transaction deadlines, lock/statement timeouts, admission limits and existing safe logging; verify aggregate resource use rather than multiplying the current per-process budgets.

### Initial capacity and cost targets

| Setting | Initial target (validate in PR B) |
| --- | --- |
| Concurrent writable workspaces | 5 |
| Absolute session lifetime | 2 hours |
| Inactivity expiry | 45 minutes |
| Reset | On user request or before expired slot reuse |
| Reclamation | Opportunistic on real requests, no paid worker or keep-alive |
| Limits | Per-client allocation rate, bounded leases, record/mutation quotas, input sizes, bounded total connections and storage |
| Pool exhausted / sandbox unavailable | Clearly labeled read-only master fallback; allow retry, never silently share a writable slot |

Server-side expiry is authoritative; passive polling must not keep leases alive indefinitely. Keep only necessary anonymous session metadata and fictional inputs; expire visitor changes at reset/reclaim. Avoid external email, account recovery, integrations and notifications; simulate only when clearly labeled. Avoid storing actual personal information and disclose temporary retention.

Budget: **0 PLN/month**; one existing Render Free service, two Neon Free projects, GitHub Actions within included limits. Provider quotas are not unlimited: [Neon plans](https://neon.com/docs/introduction/plans) and [Render Free](https://render.com/docs/free). At planning time Neon Free documents 1 GB storage and 100 CU-hours per project/month, 10 branches/project and 5 GB public transfer/project/month. Validate actual plan and headroom before provisioning; measure real storage, reset overhead, CPU, pooling, cold start and egress. Lower capacity or fall back to browse mode rather than incur charges. Never upgrade or add paid infrastructure without separate owner approval.

## 4. Functional scope

Audit against [workflows](WORKFLOWS.md), original functional documentation, actual schema/resolvers and existing UI; do not enable legacy mutations wholesale.

| Role | Target restoration |
| --- | --- |
| Resident | Submit/cancel card, address, shelter and personal-data applications; manage own cards (including blocking) and allowed profile fields |
| Official | Review/approve/reject applications, scoped resident management and eligible shelter/card changes |
| Superofficial | Official functionality plus creating/managing officials in authorized municipality |
| Company | Manage its shelters, bins, cards, contracts, rates, profile and card orders |
| Housing cooperative | Organization functions plus authorized occupant relationships and card lending/return |
| Administrator | Manage shelters, owners, superofficials and bulk card orders within workspace |

For every operation define allowed actor, object/relationship scope, field validation, state transition, transactional atomicity, conflict/idempotency behavior, UI feedback and test coverage. Audit legacy ID generation, serialized card/shelter links, PIN/password handling and FK integrity. Mark any operation not safely restorable with an explicit reason and approved replacement/deferral. Broad unscoped resident search and real password recovery are not enabled.

## 5. Delivery plan (ordered PRs)

| PR | Scope | Acceptance gate |
| --- | --- | --- |
| A — Functional & Security Audit | Inventory every historical workflow, mutation, route, resolver and UI control; map roles, ownership, prerequisites and side effects; plan schema fixes, feature gates and tests. Evaluate outstanding dependency advisory before exposing writes. | Complete traceable operation matrix; threats/authorization and acceptance cases documented; no public write access or infra changes. |
| B — Sandbox Infrastructure | Prototype and select isolated databases/schemas, fixed pool, fixture restoration, session/lease model, DB credentials, request context, role switch binding, reset/expiry/fallback and resource limits. | Two simultaneous sessions demonstrably isolated at API and DB layers; reset/expiry/stale-token and in-flight failure cases pass; restart survival; measured free-tier headroom; existing master remains read-only. No unaudited public mutations. |
| C — Resident & Municipal Workflows | Restore audited resident, official and superofficial flows with transactional writes, validation, typed GraphQL and truthful UI feedback. | Authorized cross-role end-to-end application lifecycle works after refresh and role switch; object-level denials, invalid transitions, rollback and concurrency covered. |
| D — Organization & Administration | Restore audited company, housing cooperative and administrator flows with integrity/ownership checks and synthetic-only account safeguards. | End-to-end card lending/return, card order review and shelter/contract/rate management; negative cross-role/community/workspace checks, conflict and integrity tests. |
| E — Demo UX, Verification & Release | Session panel and countdown/reset/capacity management; polish all six roles; regression and security testing, resource measurements, docs and controlled release. | All acceptance gates below pass; exact PR/main CI, approved Free-tier provisioning, exact deployed SHA and controlled hosted verification; documented rollback and known limitations. |

Each PR has a bounded scope, tests and review. Keep feature gates closed by default until the relevant controls and workflows pass. Production DB/Render changes require an explicit release plan and authorization covering the exact synthetic targets; do not loosen the current reader to enable writes. For PRs A–D use disposable CI/local environments and keep public defaults read-only until the final coordinated rollout.

## 6. Final acceptance

- All six roles can perform the approved write workflows, with actual committed PostgreSQL changes after reload and cross-role switch; rejected operations never fake success.
- New visitors see identical versioned starting data. Two separate sessions cannot read, mutate or reset each other's data, even with guessed IDs, captured stale tokens, or administrative roles.
- Master fixture data and other slots remain unchanged; reset and expiry are deterministic, atomic, idempotent and safe under concurrent requests. Crash/restart and reset failure do not expose prior data.
- Verify all allowlisted mutations and deny non-allowlisted mutations; maintain object-level authorization, secure cookies, rate/complexity limits, redaction, bounded DB privileges, schema constraints, sanitized errors and no real external side effects. Include CSRF/origin handling and replay/concurrency tests.
- Existing six-role API/UI, bundle, accessibility, codegen, database integrity, permission and session regressions pass on disposable baseline and enriched fixtures. Add full cross-role E2E and sandbox capacity/expiry/reset tests.
- Confirm free-tier usage with realistic measured load; explain capacity/expiry, cold starts and fallback. No new paid obligations.
- Release using [Deployment](DEPLOYMENT.md): reviewed PR, exact main CI, migrations/provisioning and rollback rehearsal, verified live SHA and hosted sandbox tests on isolated throwaway workspaces only. Record evidence in PR E and update the living docs; no claim of production readiness.

## 7. Progress

- [x] PR A — audit (static inventory and restoration contracts; public gates unchanged)
- [ ] PR B — merged (PR #14; exact CI green); local + hosted SQL isolation/reset proof complete; hosted direct/pooled application connectivity pending
- [ ] PR C — first local command set and integration scenarios, remaining legacy paths pending
- [ ] PR D — first local command set and integration scenarios, remaining legacy paths pending
- [ ] PR E — local session UI and capacity/error feedback; hosted release blocked pending full acceptance

Implementation-specific decisions and evidence belong in the PR and living docs. Do not accumulate separate per-PR state documents. Historical stages 1–7 are indexed in [Stability](STABILITY.md).

### PR A outcome and handoff to B (2026-12-29)

- [Workflow register](WORKFLOWS.md#stage-8a--audited-operation-register): 70 mutation source files (69 registered leaves, one orphan duplicate), 35 query resolver files, 75 textual client mutation declarations (74 match input types, one commented outdated PIN declaration), six role views, UI gates and HTTP routes reconciled. The matrix defines target actor, relationship, validation, transition, transactional effects, and positive/negative acceptance for each group and leaf.
- [Security review](SECURITY.md#stage-8a--security-review-and-write-release-blockers): 14 prioritized findings, migration plan, ten shared acceptance test categories, and dependency decision. No candidate leaf is enabled or certified. Deferred legacy password, PIN, recovery and public registration must stay unavailable; synthetic-only contact fields and generated non-login domain actors preserve the six canonical identities. Missing organization-owned contract/rate, shelter/bin and revoke workflows need dedicated scoped commands rather than broader official rights.
- Static verification: `node --test scripts/test-stage8a-audit.cjs` passed 3/3 tests against the retrieved baseline resolver files and audited documentation. Local Git clone was unavailable; source was retrieved via GitHub API. No database or application tests were executed in this audit, and the known advisory was evaluated using the lockfile and vendor advisory, not a fresh installed-dependency audit. The existing release and read-only protections are unchanged.
- B is next: settle isolated database/schema choice via disposable two-slot proof, persistent leases/generation fencing, request-specific context including identity helpers, atomic reset and fixture fingerprint, separate credentials, aggregate pool/resources, strict single-command allowlist and CSRF. Resolve the identified high GraphQL Tools advisory with a tested supported dependency change prior to write exposure. Do not provision or mutate hosted services until the exact synthetic targets and plan are authorized. Do not begin C/D before B's isolation gate passes.

### PR B — implementation and evidence (2026-12-30)

**Decision:** choose a fixed pool of independent PostgreSQL databases, not schemas and not a Neon branch per visitor. Initial POC capacity is two, not the previously proposed five; increase only with measured headroom. Each slot contains an owner-only immutable snapshot, its own singleton lease row, and three separate non-owner credentials: runtime, control and reset. The lease row is inside its slot DB rather than in a separate central coordinator DB so that the fence, business transaction and reset use the same PostgreSQL lock/transaction system. The server scans the two fixed slots; no client-supplied DB identifiers. The anonymous browser cookie is a cryptographically random 256-bit bearer secret (hash persisted), not a second JWT; the signed role JWT binds the secret hash, lease generation and role version. Server-side DB state is authoritative.

- Start atomically acquires a clean slot, or reclaims an expired slot after committing a generation fence. Absolute lifetime two hours, inactivity 45 minutes; only explicit role selections and successful commands extend inactivity. Role selection/logout increments role version; logout preserves the workspace. Reset rotates the session secret, invalidates the role and restores the exact snapshot; release resets and frees. A stale token never silently maps to the master/another slot.
- Runtime reads and the technical synthetic probe execute within a slot transaction that validates and locks the authoritative lease row. Reset waits for that fence; a lock timeout rejects the reset for retry. Once reset state is committed, no old request may enter. Restore truncates only the fixed domain table set, loads the frozen snapshot in FK order, checks schema inventory and verifies its fingerprint before reallocation; failure quarantines, crash leaves resetting unavailable. Manual repair requires a reviewed operator procedure, never automatic reuse of unknown state.
- All existing GraphQL mutation leaves are still blocked by the original query-only HTTP guard; introspection is additionally disabled in prototype mode. The only write is the local-only bounded test probe changing the canonical resident's synthetic display name (not a restored business workflow). It has a dedicated API/DB allowance and tests; no generic input/SQL/command endpoint. GraphQL read context and auth helpers receive the validated transaction explicitly; no master singleton import is permitted in domain/sandbox/helper code.
- **The prototype deliberately refuses production, Render and non-loopback database URLs**. A failed slot startup does not take down the master reader. New runtime routes are not present without explicit local `SANDBOX_POC=true`. No public feature flag, frontend capability exposure or Render deploy was changed. The separately approved hosted SQL proof below does not enable the prototype.
- Dependency gate: narrowly override Apollo 5.5.5's nested GraphQL Tools Utils to 12.1.0, already used elsewhere in its graph. Apollo's upper cap was about Node 20 compatibility; this repo uses Node 22.22+. Reproducible install and fresh audit showed runtime 0 vulnerabilities; full audit 2 moderate dev-only, no high/critical. This is an explicit reviewed override, not a forced downgrade; remove when supported upstream ranges allow it.
- Local proof on PostgreSQL 16.16, enriched fixture: two concurrent sessions, identical initial fingerprint, committed probe visible after role switches/restart, unchanged master and other slot, all six roles, strict cross-DB credential denials, stale role/session rejection, both expiry paths, passive reads not extending lease, bounded explicit activity, capacity fallback, in-flight lock timeout/retry, exact reset fingerprint and corrupted snapshot quarantine across restart; unavailable slots fall back to master. The final measured reset was 945 ms, database sizes 12,278,807 and 12,327,959 bytes (about 25 MB total), six active slot connections (one per credential). These are local observations, not a Neon latency/compute/egress SLA. Local test scripts, backend build, master API smoke and master DB barriers passed. CI includes the exact POC flow on fresh PostgreSQL 16.
- Initial read-only provider check: organization was on Free with one project, the existing master in EU Central. Current [Neon plan](https://neon.com/docs/introduction/plans) lists 100 projects, 1 GB storage, 100 CU-hours and 5 GB public network transfer per project. The local size suggests capacity headroom but actual Neon logical storage, CU, transfer, cold-start and reset time have not been measured. At that point no new project had been created; no financial commitment.

### PR B — approved Neon SQL proof (2026-12-30)

- Product owner explicitly approved `trashbin-manager-sandbox` on the existing Free organization; created project `small-cell-18337292`, EU Central, PG18, branch `br-twilight-fire-bhm5xdos`, single compute `ep-tiny-truth-bh7pls7j` pinned to 0.25 CU, default suspension. Two DBs `trashbin_sandbox_slot1` and `trashbin_sandbox_slot2` owned by `sandbox_owner`. Never connect the production master or change Render to use this project yet. No plan upgrade or paid resource.
- Direct DNS from the local executor failed (`EAI_AGAIN`); provider SQL connector was used instead. Applied both versioned migrations in transactions to empty DBs, loaded the same 18-table baseline export from a freshly generated local synthetic fixture, applied the versioned portfolio seed, verified 156 users/4,812 waste rows per DB. The two enriched seeds originally differed only in randomly disabled fixture password placeholders; normalized those synthetic non-login placeholders once in both DBs and snapshots with a fresh random seed, then verified bit-identical full fingerprints. No real data was loaded. Future provisioning must export the whole enriched fixture once, not run the randomized seed independently per slot. The manual SQL proof did not record Prisma migration metadata; it is not a verified hosted Prisma deployment/migration routine.
- Applied slot SQL with local-reader-only grants omitted and `_prisma_migrations` revocation omitted (the migration table does not exist on these SQL-only proof DBs). Created six SQL non-owner login roles, revoked PUBLIC DB privileges, granted exact per-slot CONNECT. All six authenticated via the provider connector and reported the correct DB/role; 6/6 real cross-slot connections rejected with SQLSTATE 42501. 6/6 privilege-denial probes (snapshot, lease metadata, identity field, reset function and business data for control/reset) rejected. No credential values saved in repo.
- Using actual control/runtime/reset roles on slot 1, acquired lease, fenced technical write, touched lease, confirmed persisted canary in slot 1 and unchanged slot 2, fenced generation, rejected old token and restored exact stable fingerprint. Hosted reset call wall-clock 1.394 s including connector overhead; both slots returned `free`, fingerprint `bdc8648cd05c1c6417bd8d6750f1abfc`, SQL sizes 12,599,296 and 12,369,920 bytes (~25 MB total). Explicit C collation for catalog and row ordering fixes locale-dependent inventory comparisons; after replacing fingerprint function in both free proof slots, the same fingerprint was verified again. No public backend traffic or app deployment was involved.
- Usage API/project counters returned zero immediately after testing despite real queries; this is not reliable consumption evidence. Project storage cap reported 1 GiB and compute pinned to 0.25 CU, but actual billed/logical storage, CU hours, egress, under-load performance and cold-start metrics remain unverified. Free plan remains unchanged.
- Added `scripts/check-sandbox-neon.cjs`, which validates all six credential URLs against the isolated endpoint and uses read-only Prisma transactions with direct and pooled endpoints. Network DNS prevents the 12 connection probes in this executor; the provider connector proves PostgreSQL role/DB isolation, not Prisma/PgBouncer connectivity. Run checker from a trusted network, using securely supplied slot credentials, and record results before hosted runtime exposure. Never put owner credentials in app or repo.
- CI fixes: explicit database dependency in existing portfolio acceptance test; owner DB URL for disposable clone CI step (previous reader URL overridden); deterministic C collation after real CI locale mismatch. See PR #14 for exact CI run evidence.

**Remaining gate:** review/merge PR B after exact CI succeeds and with deployment consequences understood. Verify direct/pooled application connections via the checker, versioned hosted provisioning/reprovisioning with proper migration metadata, and current usage/cold-start/load and egress before enabling hosted writes. Keep the prototype disabled on Render. In C/D, replace the technical probe with audited flat single-command typed mutations and immutable capability deny-by-default contracts; extend reset inventory and sequence initialization with every schema migration. No public write release until E. For future multiple instances, add cross-slot per-visitor allocation idempotency/admission and persistent command/record quotas; the current local process uses fixed capacity and bounded rate limitations, not a distributed limiter.


### Local interactive workflow increment (C/D and E preview)

PR B merged `fdbdfca213ce3b1a9a8417bb5f06d2cca62c1a33` after both exact-head CI runs passed. The existing Render service was still on the verified Stage 7 SHA when checked; no public write feature enabled. Neon project metrics subsequently reported 138 CU-seconds (~0.038 CU-hours), 544 active seconds and 43,515 bytes of network transfer for the earlier bounded SQL proof. These are historical provider counters, not a projected monthly workload or full application load test; synthetic storage API remains zero/unreliable.

Implemented a separate, fixed flat GraphQL command document at `/api/demo/command` (dedicated input enum/typed scalar fields, exact operation allowlist, no legacy nested mutation execution). Role binding is server-derived, permissions fail closed, fields are checked per command, all writes share an exclusive lease row transaction fence and a 100-command durable quota, and rollback includes the quota. Every successful command checks absolute expiry again before commit. Grant set is restricted to fixed slot domain tables/columns, no delete/schema/credential-update rights. Synthetic new actors have reserved generated IDs and cannot authenticate as canonical roles. No production config gate was opened.

Implemented local operations: resident card, name, shelter and address applications (submission/cancel/review, address add/edit/retire), card block and shelter unlink; municipal reviewer decisions and scoped synthetic resident creation; superofficial synthetic official creation/block; organization bulk card ordering, owned shelter link/unlink, names, bin status and contract/rate create/archive/update; cooperative occupant add/removal and card lending/return; admin order decision, shelter creation and ownership addition, synthetic superofficial creation/block. Existing legacy forms remain read-only; added lazy-loaded role-capability workspace panel with scoped record selectors, explicit start/reset/release/browse, expiry display and honest failure/success feedback. Only fictional values intended, no passwords or external side effects. IDs use cryptographically random bounded integers with collision rollback rather than legacy max-ID allocation (no DB sequence migrations); the UI shows explicit record IDs.

**Local evidence:** `scripts/test-sandbox-commands.cjs` exercised real committed resident card application and official acceptance, address request/approval, synthetic actors including superofficial creation/block, order approval, card lending/return, bin and shelter management, contract/rate/archive, wrong-role/community/workspace/replay/CSRF failures, restart and exact reset across both slots. Fresh PostgreSQL 16.16 en_US.utf8, same fixture inventory. Existing sandbox lifecycle test passed (486 ms observed reset, ~25 MB total, six connections, role changes, expiry, quarantine, restart/denials). 17 existing backend/audit/config checks passed; server build and client typecheck/build passed. CI includes the command and new browser cross-role tests before the destructive disposable quarantine test. Local Chromium 131 browser test passed: start, resident card request, database-confirmed persistence after refresh, logout/role switch, official approval, mobile-width layout, exact reset of both slots, and release. A fallback local Chromium binary was needed; the pinned CI Chromium test is still pending. First increment commit `3282de7a38eb38cc3f14c2f779b7b4eb32c59bfc` passed the complete pull-request CI run #86 (before this added browser test).

**Not complete / release blockers:** this is a substantial local increment, not a certification of all 69 historically registered leaves. Additional legacy flows (including full direct municipal resident/card/address/contract management, approval of pending new users, organization addresses, removal/retirement of owners/shelters with dependent relationship handling, and official restore) lack separate audited implementations or complete coverage. Existing UI actions need capability-by-capability integration and broader browser E2E for the new panel beyond the verified resident-to-official card workflow; current UI is a separate workbench and does not restore all legacy buttons. The hosted Neon databases remain B-only proof; no schema/grant change or public credentials deployed. Direct/pooled Prisma connectivity and realistic usage, secure hosted cookie/config, bounded multi-instance admission and controlled exact-SHA release/rollback still need verification. Do not expose local POC publicly, do not claim C/D/E finished, and do not bypass the master reader.
