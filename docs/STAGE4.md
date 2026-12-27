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
