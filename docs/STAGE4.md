# Stage 4 — architecture and technical debt

## Scope and guardrails

This refactoring targets the public, synthetic read-only portfolio demo. It does not enable legacy writes, remove the production gate, change database credentials, run migrations against Neon or deploy to Render. The six demo roles, existing URL paths, and GraphQL contract remain the acceptance baseline.

## Implementation

- **GraphQL contract:** remove unreachable hand-written DocumentNode modules and the legacy common schema facade. UI report/card types are derived from generated operation results; form-only types and callbacks no longer depend on an unrelated full user query. Migrate to GraphQL Code Generator CLI 8 / client preset 7 and use the preset's Babel optimizer so route chunks import only the documents they need. The minimum supported Node patch level is 22.18 (CI and Render use 22.22+).
- **Routing:** centralize protected-route role metadata, menu membership/ordering and view titles. Lazy-load landing, guest routes, protected views and role dashboards with a loading fallback and a generic route error view. Menu metadata is presentation-only; the existing GraphQL authorization remains independent. No intentional UI redesign.
- **Reports:** extract resident and company waste reporting from Nexus resolvers. PostgreSQL aggregates company readings by shelter/type instead of transferring each raw reading and repeatedly scanning arrays. Authorization uses the authenticated actor and active ownership; shelters without readings remain present with zero totals. Both reports reject invalid dates and cap returned groups at 5,000 (fetch one extra and fail, never silently truncate). Category IDs, not translated names, determine totals. The resident line chart still merges readings per UTC day. Frontend reporting uses query results directly and derives monthly totals without duplicate state; loading/error states cannot show an earlier report as current.
- **API structure:** separate startup validation, application middleware composition, demo identities/routes and sanitized HTTP error responses. Startup now also requires active, unique expected identities. Apply no-store even to parser/throttle errors; unrecognized API routes no longer fall through to the SPA.
- **Dependencies:** compatible server transitive patches for braces, picomatch and diff; no forced overrides. Apollo 6 requires GraphQL 17 while Nexus 1.3 supports 15/16, so that migration belongs in a dedicated schema/runtime change.
- **Regression:** add report-service tests for scope, fractional totals, invalid ranges, missing data and fail-closed caps; verify API error and report behavior and menu paths across six browser roles. Add an initial HTML-referenced JS budget of 1,000,000 bytes.

## Measured improvements

Stage 3 locally built a single 2,088.37 kB minified JavaScript entry (596.11 kB gzip). The stage 4 route/operation code split reduces the HTML-referenced entry to about 779 kB (217 kB gzip), roughly 63% smaller in raw bytes. This is a build-artifact measurement, not a Lighthouse result or total-session transfer measurement. A shared client chunk still exceeds Vite's 500 kB warning threshold; later optimization should profile actual load/navigation timings.

Audit snapshot 2026-12-27 (advisories can change and counts include transitive dependents):

| Scope | Stage 3 | Stage 4 |
| --- | ---: | ---: |
| Client production | 0 | 0 |
| Client full tree | 14 (12 high) | 3 (all moderate) |
| Server production | 1 high | 1 high |
| Server full tree | 6 | 3 (1 high, 2 moderate) |

Remaining findings: Apollo's GraphQL Tools range; minimatch in graphql-config and nodemon. Do not downgrade the toolchain or force an unsupported transitive major solely to eliminate audit numbers.

## Verification and release

- Local: backend build, client codegen, typecheck, production build, eight report/traffic unit tests and bundle budget.
- GitHub Actions: clean lockfile installs using Node 22, isolated PostgreSQL migrations/seed/read-only checks, API suite and six Chromium role checks. Review the PR's actual CI result before merging.
- Rollout stays separate: current Render auto-deploy has not reliably triggered since stage 3; verify the deployed commit after merge. No database migration or new environment secret is required for this stage.

## Deferred

The remaining legacy multi-entity write workflows, large selected-user/application resolvers, tenant-level schema constraints, nested relation/query costs and DB statement timeouts need focused work. The group cap limits returned aggregate rows, not server-side aggregation cost. Full CSS/Sass migration, deeper frontend state cleanup, visual modernization, production observability, and real-data readiness remain later steps. No dead-code cleanup should reactivate disabled password recovery or resident search.

## Release record — 2026-12-27

- [PR #4](https://github.com/fyrodems/trashbin-manager/pull/4) was squash-merged to main at `b1775c0a04c203b906f58b239b619e0c35f89f6d`. Branch and PR CI passed; the [post-merge main CI run](https://github.com/fyrodems/trashbin-manager/actions/runs/52144106714) passed all checks, including eight unit tests, code generation, bundle budget, clean builds/typecheck, disposable PostgreSQL seed twice and independent reader permissions, API and Chromium checks for all six roles.
- Render deploy `dep-dcokilrtqb8s7384hceg` reached live on that exact commit after a manual trigger; auto-deploy had not triggered during the observation window despite being enabled. No live database migration or credential change was required. Hosted health returned `{"ok":true,"demo":true}`; the hosted API smoke suite passed all six roles, demo guards and cross-role isolation.
- Representative hosted UI navigation was additionally checked in a browser. One logout required a retry; the login screen briefly retained the prior demo identity until reload. This is an observed intermittent symptom, not a confirmed root cause or proof of a server-side session leak. The automated CI logout checks passed.
- A separate local browser run against the hosted site was unavailable because the local Chromium executable was missing and its download failed; CI Chromium and the representative cloud-browser checks provided coverage instead. These checks do not certify every UI workflow.
- Stage 4 is complete for its defined synthetic read-only scope. The audit snapshot above remains open debt, including the high server production advisory. This is not a real-data release.

## Remaining roadmap (updated 2026-12-27)

The following stages organize the remaining work from [STABILITY.md](STABILITY.md), [SECURITY.md](SECURITY.md), [STAGE3.md](STAGE3.md), and the post-release observations above. Stage numbers describe the proposed implementation order, not completed milestones. Keep the public demo synthetic and read-only throughout.

### Stage 5 — release reliability, session regressions and dependency risk (next)

- [ ] Investigate why Render did not automatically deploy the merged main commit. Verify GitHub integration, branch and deploy settings; document a repeatable release procedure with CI gate, exact deployed SHA, health/API smoke checks and rollback. Validate the next authorized deployment end to end; retain documented manual fallback if auto-deploy cannot be restored.
- [ ] Reproduce and fix intermittent logout/stale demo identity; inspect cookie clearing, client auth state, Apollo cache/in-flight requests and navigation. Add repeatable login → logout → role switch/reload tests for all six roles, including restricted-route access after logout and no prior-role data shown.
- [ ] Review the high server runtime GraphQL Tools advisory first; assess actual exposure, compatible patches, and whether a supported Apollo/Nexus/schema migration is necessary. Recheck the moderate minimatch advisories (client/server dev tree), patch safely, preserve lockfile reproducibility, and document mitigations/owner and a follow-up if no supported fix exists. Do not force unsupported dependency overrides.
- [ ] Improve release observability: sanitized error/latency/429 metrics, health and uptime monitoring, deployment failure alerts and documented recovery; distinguish Free-tier cold starts from actual failures. No credentials or personal data in logs.
- [ ] Run clean CI, test the hosted release and record exact commit and results. Local browser setup should be reproducible or explicitly delegated to CI; do not imply exhaustive hosted UI coverage.

### Stage 6 — backend boundaries, data integrity and scalability

- [ ] Refactor oversized selected-user/application resolvers into focused services; define explicit role, community and ownership scope and test allowed/denied access.
- [ ] Add bounded nested relation pagination/query budgets and database statement timeouts; profile selected-user/report queries, indexes and aggregate cost. Avoid silently returning incomplete results.
- [ ] Review tenant relationship constraints and integrity, using disposable synthetic PostgreSQL migrations and testing cross-community references.
- [ ] Evaluate infrastructure/distributed rate limiting and concurrency controls; retain fail-closed read-only protections and verify runtime grants after migrations.
- [ ] Expand backend unit/integration tests and document query contracts; preserve all six roles and the public demo gate.

### Stage 7 — frontend quality and portfolio polish

The detailed implementation plan and PR breakdown (A–E) are maintained in [STAGE7.md](STAGE7.md). The work is planned, not complete.

- [ ] Clean up duplicated frontend state, legacy hooks/components and CSS/Sass deprecations; do not reactivate intentionally disabled flows.
- [ ] Profile real load/navigation timings, optimize the remaining large shared JS chunk, set measurable budgets and record Lighthouse or equivalent before/after measurements separately from raw bundle size.
- [ ] Improve responsive behavior, accessibility, loading/empty/error states, visible read-only affordances, and consistent visual language without changing role authorization.
- [ ] Expand E2E coverage to meaningful role workflows and regressions, including mobile viewport checks; refresh README, architecture, development/deployment documentation and portfolio presentation.

### Stage 8 — optional real-data/production readiness (separate decision)

Not required to finish a portfolio demo. Do not enable real data or writes merely because stages 5–7 pass.

- [ ] Audit and design object-level authorization for all legacy mutations: application review, official administration, card ownership/assignment/lending, contracts, account lifecycle and cross-community history.
- [ ] Model transactional changes and state transitions with integrity constraints, validation and positive/negative integration tests on isolated synthetic databases. Review PIN/authentication and recovery design.
- [ ] Review historical secret exposure privately and confirm revocation/rotation of any previously valid secrets with their owner; review token lifecycle and revocation, privacy, retention, access auditing, incident response, backup/restore and security review.
- [ ] Establish production infrastructure, observability and independent security acceptance. Any decision to enable real-data use or writes requires explicit approval and a separate release plan.

Acceptance for the portfolio path: stages 5–7 pass their agreed checks, CI is green, the hosted demo matches the verified main commit, and outstanding risks are documented with owners/mitigations. No claim of production readiness.
