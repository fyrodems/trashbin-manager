# Security and deployment boundaries

## Supported deployment boundary

The public portfolio service is an **isolated, synthetic, read-only demo**, not a production deployment for actual residents, officials or businesses. `NODE_ENV=production` refuses to start without `DEMO_MODE=true`. The demo verifies the six expected synthetic identities at startup, restricts demo login to those roles and does not create database sessions for visitors. Non-demo development binds to loopback only.

Use a dedicated PostgreSQL database containing synthetic data only. The startup identity check cannot establish that every row in the database is synthetic. Deployment migrations and the guarded demo seed are intentionally separate from the runtime read-only Prisma client; they still require database write privileges. Do not connect this application to the original SQL Server or any database containing personal information.

## Findings and remediation

| Area | Current control |
| --- | --- |
| Public demo writes | The HTTP boundary accepts only one GraphQL query operation per JSON POST. It rejects mutations, subscriptions, batched and persisted requests. The runtime Prisma middleware independently permits only known read actions and rejects raw SQL. Legacy auth routes are denied in demo; logout only clears browser cookies. |
| Authentication | Access and refresh JWTs use explicitly allowed signing algorithms and token purposes, validate identity payloads and active user status, and fail closed for invalid credentials. Refresh sessions are bound to their user and rotated with securely generated identifiers in local non-demo code. Demo login does not issue refresh sessions. Cookies are HttpOnly, SameSite=Strict, and Secure in production. |
| GraphQL authorization | Administrative, official, super-official, company and housing-association entry points apply server-side role checks. Shared lookups, company reports and ownership reads use the authenticated user's identity and relationships instead of trusting arbitrary identifiers. The legacy shared resident search is no longer available to housing associations; existing occupants and rented-card labels use their scoped endpoints. |
| Official data scope | Resident searches apply the official's active community scope in the database. Selected resident addresses, linked cards, dumpsters, contracts and related rates are scoped. Pending address applications use the application's community; card and dumpster application reads restrict related dumpsters and card relationships. Archived applications use reviewer user identities and community filters. Unassigned cards without a demonstrable scoped dumpster are omitted from official selected-user views. |
| Secret exposure | Legacy nullable GraphQL PIN fields return `null` rather than stored values. Passwords and recovery tokens are not exposed by the read schema. Incomplete legacy password-recovery flows are disabled instead of providing a misleading verification path. |
| Database query safety and compatibility | Former resident dashboard reports used legacy SQL Server-specific expressions and joins. They now use scoped Prisma reads, actual card-linked dumpster IDs, per-contract rates, and fractional waste totals. This also permits removal of raw SQL from the demo runtime allowlist. |
| Resource limits and responses | The JSON body limit and GraphQL field, alias, nesting and fragment-expansion limits bound individual requests. Batched requests and production introspection are disabled. The API suppresses stack traces, disables its identifying response header, adds basic clickjacking/content-type/referrer protections and marks API responses `no-store`. |
| Seed protection | Demo seeding requires explicit demo mode, refuses a database with non-demo user identities, and does not delete existing data. The historical destructive seed is separately gated for explicitly authorized local development. |

## Verification

The regression suite (`scripts/smoke-demo.mjs`, `scripts/smoke-ui.cjs`) and CI use a disposable, seeded PostgreSQL instance; they cover the six role identities, representative permitted reads, role and relationship denials, malformed GraphQL requests, read-only behavior, and browser navigation/logout. See [DEVELOPMENT.md](DEVELOPMENT.md) for running the tests. These checks are a regression safety net, not a penetration test or a certification of every resolver.

## Residual risks and prerequisites for real-data use

- **Keep the production gate closed.** The non-demo legacy write workflows are not audited end to end. In particular, official application review, cross-community official administration, multi-community history, card assignment, transactional changes, and recovery/account lifecycle need an explicit authorization model and integration tests. A role gate alone is not object-level authorization.
- Preserve the existing independent least-privilege reader and separate migration/seed credentials; extend scoped DB authorization and integrity constraints before enabling sandbox writes. Prisma middleware is an application control, not a replacement for database authorization.
- Preserve the existing local rate, concurrency and pagination controls; add infrastructure-level/distributed throttling and shared admission control before any wider or multi-instance deployment. The request-size/complexity checks alone do not control aggregate traffic or unbounded logical result sets.
- Use distinct, strong token secrets and rotate them through the hosting provider. Check historical secrets in Git and revoke/rotate any that were ever valid; this cannot be accomplished by a source change alone. Do not log credentials or personal data. Demo logout clears local cookies but does not individually revoke a still-valid access token.
- PIN and card authentication need a reviewed secret-handling/storage design before enabling writes; existing legacy inputs/storage are not a guarantee of safe handling. The nullable response redaction and read-only gate are intentionally conservative.
- Renew supported dependencies regularly, evaluate remaining advisories and migrate off end-of-life components. Use reproducible lockfile installs and CI checks. This audit does not claim zero vulnerabilities or dependency support indefinitely.
- Real personal data requires privacy, retention, access auditing, incident response, data minimization and security review beyond this demo's scope.

## Reporting issues

Report suspected security issues privately to the repository maintainers, without including credentials, personal information or exploit details in public issues. Test only locally or against an environment explicitly authorized for testing.

## Database and request controls

- Database-level read-only login: a startup probe rejects elevated privileges, schema CREATE, table ownership/membership and write grants (including column grants) in the configured schema. CI independently attempts a harmless no-match write through an unguarded Prisma client and requires a permission denial. This is a defense-in-depth check, not an audit of every database object or permission outside the demo schema.
- The runtime only receives the reader URL; the migration/seed role is used separately. See [DEPLOYMENT.md](DEPLOYMENT.md).
- Bounded resident-search pages, fail-closed top-level list limits, local request budgets and minimal structured request telemetry. These complement enforced database timeouts; they do not replace distributed throttling or production monitoring.
- Resident search: max 100 results per page, offset up to 10,000; other root lists reject above 1,000. In-process login budgets 30/client/min and 180 global; GraphQL 600/client/min and 1,800 global; bounded active requests (8 login, 16 GraphQL). See the [historical implementation](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE3.md) for context.

## Scoped reports and request handling

Report aggregates are scoped by the authenticated actor, capped and rejected if incomplete; this does not bound all database work. Startup verifies active synthetic identities, parser errors use sanitized responses, and no-store applies to throttled or malformed API requests. The public production gate stays closed to real data and writes.

## Session and telemetry safety

Demo login/logout now replaces the document rather than refetching old
protected Apollo observers with changed cookies. Identity loading/error
states are fail-closed in the UI, and the SPA shell is no-store. This does
not revoke an already-issued access token or authorize legacy writes.
Structured request and GraphQL error-count logs exclude credentials,
identities, request bodies and arbitrary error text. The high Apollo
transitive advisory and moderate dev-only minimatch advisories remain
documented in the [dependency assessment](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE5.md); forced fixes are not considered safe.
The production gate and independent reader grants are unchanged.

## Integrity and resource budgets

Composite foreign keys, exclusive rate contract ownership and scoped query contracts protect selected relationships. GraphQL requests have budgets of 64 logical Prisma calls, 12,000 returned array entries and a 10-second admission window; SQL statement timeout 3 seconds, lock timeout 1 second, Prisma pool wait 5 seconds and max five connections per process. These are not end-to-end cancellation or distributed DDoS guarantees. See [historical backend contracts](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE6.md) for nested caps, pagination and migration details. Current
relationships are not historical tenant authorization; semicolon card
links and legacy writes remain unresolved. Startup fails closed if the
migration constraints or database timeout settings are missing. The
read-only runtime grants and real-data gate remain mandatory.

## Synthetic fixture identities

The startup check accepts only the six canonical public accounts and reserved, strictly identified synthetic fixture actors. Login and access-token validation still accept only the six canonical public identities; additional actors never authenticate. The portfolio seed is explicit, guarded, transactional and additive, executed by the owner separately from the runtime reader. No write permission, query budget or real-data gate is relaxed. See [Deployment](DEPLOYMENT.md#portfolio-fixture-enrichment) for seed and rollback ordering.

## Frontend and verification

The role menu and disabled controls are presentation only. The demo chooser remains fail-closed on missing, failed or malformed configuration; the local credential form is deferred until explicit non-demo discovery. No server authorization or independent reader policy is relaxed. Session replacement and same-tab role isolation remain tested. Baseline and enriched tests use temporary databases; hosted tests use canonical synthetic identities, read operations and guarded negative requests only.

2026-12-29 `npm audit`: client runtime 0 findings, client full 3 moderate; server runtime 1 high (`@graphql-tools/utils`, GHSA-c4qx-w738-7hr3), server full adds 2 moderate (`minimatch`/`nodemon`). The high finding's automatic suggestion is a transitive major-version downgrade, so retain the tested lockfile pending a compatible upstream fix and separate verification. These results are point-in-time package reports, not a security certification. See [Stability](STABILITY.md) for release evidence. [Stage 8](STAGE8.md) is approved for isolated synthetic sandbox writes only; real-data use remains unapproved. Keep all current read-only protections until the independent sandbox authorization, reset, DB privileges and isolation gates pass. Never make the master writable or expose unaudited legacy mutations.
