# Stage 2 — stability and security

This work builds on the deployed stage 1 portfolio demo. The acceptance target is a reproducible **synthetic, read-only** demonstration, not production readiness for real municipal data.

## Workstreams

1. Frontend: eliminate the 138 TypeScript errors; retain working dashboard, form, chart and GraphQL interactions. Make typechecking mandatory in CI.
2. Backend: harden demo requests, JWTs, cookies and role/relationship scopes; reject writes independently at HTTP and database-client layers; stop exposing PINs; replace SQL Server-only dashboard reads with PostgreSQL-compatible Prisma queries.
3. Dependencies: remove unused packages, update compatible versions and lockfiles, audit runtime dependencies; do not force incompatible upgrades merely to reduce an audit count.
4. Verification: build both applications, migrate a disposable PostgreSQL database and seed it twice, exercise permitted and denied API requests for every role, then smoke-test dashboard navigation and logout in Chromium. Run the same checks in GitHub Actions before merging.

## Local verification

- Frontend: 0 TypeScript errors; Vite production build passes. Vite still warns about large chunks and ignored router module-level directives; bundle optimization is out of scope.
- Backend: production build passes; disposable PostgreSQL 16 migrations and two consecutive seed runs pass.
- API: all six roles pass representative reads, cross-role/community denials, malformed and mutation requests. The compiled Prisma runtime rejects direct writes and raw SQL.
- Chromium: all six roles pass login, dashboard, fixture content, restricted-route redirect, logout and reload checks with no uncaught browser errors or HTTP 5xx. Fixed a logout regression caused by expected auth errors on Apollo active-query refetches.

## Dependency findings

Snapshot from npm audit on 2026-12-27; advisory counts can change and include transitive dependents of the same underlying issue.

| Scope | Before | After | Critical after |
| --- | ---: | ---: | ---: |
| Client, production dependency tree | 65 | 3 (high) | 0 |
| Server, production dependency tree | 32 | 5 (4 high, 1 moderate) | 0 |
| Root, including development dependencies | — | 0 | 0 |

React Router is upgraded to 7, and GraphQL and several server libraries are updated. The client chart package remains on a compatible G2Plot 2.4.35; the audit-suggested downgrade fails the Vite build because the legacy plots package imports a missing chart export. Its transitive `fmin` / old Rollup chain remains flagged. Plan a chart-library migration separately. The remaining server advisories concern Apollo and transitive GraphQL tooling; the audit-suggested major Apollo upgrade requires changes to Node, GraphQL and Express integrations beyond this stability pass. Full client development-dependency audit was not completed; the runtime counts are not a blanket claim of security.

## Decisions and limits

- The public demo is deliberately read-only. Legacy password recovery and the broad housing-association resident search are disabled with explicit UI notices until a safe, scoped replacement exists.
- Representative route and API smoke tests do not certify every business workflow or real-data isolation. No real data, live database configuration or live service is modified by this branch.
- Keep the existing deployment until the stage 2 PR passes CI and is reviewed. See [SECURITY.md](SECURITY.md) for the residual risks and real-data prerequisites.
- Next stage: modernize the chart and server dependency stacks, implement a least-privilege demo DB credential, add bounded pagination, rate limiting, monitoring and scoped write-workflow tests before considering production use.
