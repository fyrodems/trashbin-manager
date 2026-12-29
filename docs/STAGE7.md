# Stage 7 — frontend quality and portfolio polish

Status: PRs A–D merged and deployed; PR E implements final testing, portfolio documentation and release verification. Final release status and exact-SHA evidence are recorded in the PR E conversation after CI/Render verification. Planning baseline: 2026-12-28.
This stage is the final planned portfolio milestone; Stage 8 production/real-data readiness remains a separate optional decision.

## Starting point and evidence

- Stages 1–6.5 are complete for their defined demo scope; all prior PRs have merged.
- Reviewed main and live Render commit: `d712ae4521ca7beb849302c30f260d2903fab7d1` ([PR #7](https://github.com/fyrodems/trashbin-manager/pull/7)); no open PRs at review.
- [Main CI](https://github.com/fyrodems/trashbin-manager/actions/runs/52276737056) and [hosted verification](https://github.com/fyrodems/trashbin-manager/actions/runs/52278382043) passed. Render deployment `dep-dcp3ness728c73avjrsg` was live on the same commit.
- Stage 6.5 supplies 156 synthetic users (six login identities), five communities, 44 shelters, 219 cards, 810 rates and 4,812 readings. The existing dataset is sufficient for the scope; no further live seed expansion is planned.
- Reviewed [STABILITY](STABILITY.md), [SECURITY](SECURITY.md), [Stage 3](STAGE3.md), [Stage 4](STAGE4.md), [Stage 5](STAGE5.md), [Stage 6](STAGE6.md), [Stage 6.5](STAGE6.5.md), architecture/workflows, frontend file tree, representative source files and CI. The planning review did not execute new tests, Lighthouse or full hosted visual QA. Historical audit and size measurements are not new measurements.

## Objective and guardrails

Make the existing app a technically credible, polished, responsive, accessible portfolio demo with correct data states, consistent role-specific experiences, measurable performance and meaningful test coverage. Modernize in place; retain React, TypeScript, Vite, Ant Design, Apollo Client, GraphQL/Codegen, Chart.js and SCSS Modules. Do not introduce redundant state libraries (Redux, Zustand, TanStack Query) or rewrite the app in another framework.

Preserve all six role identities, existing paths and API contract, authorization and relationship scopes, Stage 5 session isolation, Stage 6 query budgets/timeouts and independent PostgreSQL reader grants. Keep public demo synthetic and read-only; do not activate account recovery, broad association resident search, legacy mutations or real-data access. No planned DB migrations, live seed writes, secrets, Neon snapshots or infrastructure setting changes. No change to those guardrails without a separately approved scope. UI action guards are presentation controls, not security boundaries.

## Confirmed findings and priorities

P0 blocks stage completion; P1 is core work; P2 is cleanup/presentation. Evidence is based on the source review, not assertions of an observed live exploit.

| Priority | Finding | Action |
| --- | --- | --- |
| P0 | `OfficialFoundUserView.tsx` retains Apollo results in local state and may render previous resident data when a new result is absent, loading or erroneous; similar patterns in `CompanyDumpstersView.tsx` and `AdminCardsOrders.tsx`. | Derive current render data from the current successful operation; test rapid selection changes, delayed and failed responses. |
| P0 | Legacy write controls/forms remain in UI while server rejects demo writes. | Disable/replace write actions, truthful preview only if useful; never send a demo mutation or imply success. Preserve server/DB barriers. |
| P0 | `LoginView.tsx` treats failed `/api/demo` discovery as non-demo and may expose legacy login UI. | Explicit loading/success/error/retry states; fail closed on invalid or failed discovery, including direct guest routes. Preserve supported local non-demo behavior and do not reactivate recovery. |
| P1 | Inconsistent loading, empty, error/partial result states; duplicate contract rendering in `UserMainView.tsx`. | Shared query states, single contract presentation, no stale/partial result shown as complete. |
| P1 | `OfficialMainView.tsx` initializes seven application queries; three address operations in `applicationsQueries.ts` have identical fields/inputs with different names. | One address operation, derive add/edit/delete lists and counts; target five initiated operations, measure actual traffic, preserve scope and status logic. |
| P1 | Duplicate derived state, custom debounce and repeated hooks; incomplete typing. | Apollo owns server data; React owns UI state; operation-derived types and focused helpers. |
| P1 | Landing assets: `appPreview.svg` 6.43 MB, `videoplayer.svg` 5.63 MB, `mainBannerImg.png` 2.10 MB, `smietnikomatWithBg.png` 1.98 MB, `availability.svg` 1.83 MB, `smietnikomat-offer.png` 1.40 MB (source sizes; some assets may be unused). Placeholder video images, outdated claims, eager gallery. | Inventory actual usage/transfer, optimize assets and replace misleading placeholders with genuine product presentation. |
| P1 | Stage 4 initial HTML-referenced JS ~779 kB raw vs Stage 3 ~2,088 kB, shared chunk still above Vite warning. Current bundle check counts only HTML-referenced files and permits 1 MB. | Profile current dependency graph, initial/route transfer, actual timings; tighten meaningful budgets after baseline. |
| P1 | 99 SCSS and 180 TSX files; Sass imports, global 11 px mobile text and hidden scrollbars, inline styles, unreactive `window.innerWidth`, duplicate hamburger state, fixed sizing and incomplete chart alternatives. | Shared tokens/theme, Sass modules, responsive accessible navigation, keyboard/focus, chart textual data, consistent layouts. |
| P1 | Existing E2E is representative desktop smoke and session regressions; enriched profile used for final API/UI CI, baseline for earlier backend checks. | Extend role workflows, mobile, adverse states, keyboard/a11y, both data profiles and regressions. |
| P1 | Architecture docs still mention Router 6/Apollo Server 4, README status mostly reflects stage 2. | Update documentation to implemented state and verified results. |
| P2 | Legacy hooks/components, empty styles, imports and dependencies; missing current screenshots. | Remove only proven unused code; capture real screenshots and document portfolio decisions. |

## Ordered work plan

### 7.1 — Frontend audit and baseline

- [ ] Inventory all six role routes, rendered UI, available and deliberately disabled actions, component/asset/dependency usage.
- [ ] Record clean build warnings, bundle/module report, initial/route raw and compressed sizes, JS/CSS/image/font transfer, request count and latency per representative role.
- [ ] Capture pre-change screenshots, Lighthouse desktop/mobile, FCP/LCP/CLS/TBT and route timings; fixed test environment, comparable repeated runs, measure warm and cold hosted behavior separately.
- [x] Run accessibility checks and full/production dependency audits; do not force incompatible fixes.
- [x] Record baseline in this document with exact SHA, procedure and limitations.

### 7.2 — Data and state refactoring

- [x] Focus on `OfficialFoundUserView`, `OfficialMainView`, `applicationsQueries`, `CompanyDumpstersView`, `AdminCardsOrders`, `UserMainView`, `UserPanelCards`, `OfficialSeachUser` and `authProvider`.
- [x] Render loading/error/empty/current-success exclusively as appropriate; discard stale or partial data on parameter changes or failure; validate identifiers, avoid ambiguous empty vs denied data. Preserve existing fail-closed auth and document replacement.
- [x] Remove copied query state and derived state effects; keep only input, filters, paging, selection and other local UI state. Derive counts/categories and use generated operation result types. Fix duplicate contracts render.
- [x] Consolidate identical address query operations; one query for three address categories, consistent filters/refetch and debounce; test semantics and count network operations.
- [x] Implement demo discovery fail-closed behavior and independent presentation-level write guards with regression tests. Direct protected/guest routes retain intentional restrictions.
- [x] Re-run codegen, typecheck, builds, targeted tests and all existing security checks.

### 7.3 — Design system and CSS modernization

- [x] Define shared typography, spacing, colors, radius, border, breakpoints, status and focus tokens. Centralize Ant Design theme.
- [x] Consolidate reusable PageHeader, StatCard, StatusBadge, DataSection, LoadingState, EmptyState, ErrorState, ReadOnlyNotice primitives as useful; avoid gratuitous wrappers. Reuse existing domain components where sensible.
- [x] Add `client/src/components/ui/`, `styles/tokens.scss`, shared typography/theme and modular styles; retain domain structure. No shared hooks were necessary for this scoped refactor.
- [x] Migrate local Sass imports to `@use`/`@forward`, preserve relevant CSS import semantics; remove duplicate/purely global styles, unnecessary inline styles and genuinely dead files after reference checks.
- [x] Standardize dates, waste units, numbers, cards, tables, modal controls, status and query states; visual regression checks.

### 7.4 — UI/UX modernization

- [x] Modern, visually distinct municipal management dashboard, not a rewrite. Evaluate layout in AppLayout, AuthenticatedAppMenu, Hamburger and navigation metadata: clear active route, dashboard return, identity/role, consistent page title and demo notice.
- [x] Role chooser in LoginView: six meaningful role cards/descriptions, no credentials required; responsive, explicit synthetic read-only status, loading and retry.
- [x] Resident: waste reports/date controls, cards, contracts and applications. Official: application queues/archive, resident search/paging/details and shelters. Superofficial: same plus official list. Company: statistics, shelters/bin fill, contracts/rates/card orders. Association: statistics, occupants and card relationships. Admin: orders, shelters, owners and officials. Use only actual scoped returned data; do not invent KPIs.
- [x] Ensure writes are visibly unavailable, no mutation on disabled actions; if useful, read-only explanatory previews must not suggest submission/success. Preserve intentionally unavailable workflows.
- [x] Rebuild landing content around genuine portfolio value: hero with clear demo CTA, genuine product preview, capabilities, six roles, stack/architecture and GitHub link; remove fake video/player and claims not demonstrated.
- [x] Keep original role paths and authorization; keep Polish app copy unless separately agreed otherwise. Visual direction is a proposal, not a final approved mockup; confirm any major branding change before implementation.

### 7.5 — Responsive and accessibility

- [x] Test 320–479 px mobile, 768 px tablet, 1024–1440 px laptop and 1920 px desktop; use CSS media queries/reactive matchMedia only when behavior needs JS.
- [x] Responsive menus, layouts, tables, filters, forms, charts and modals; controlled local table scroll without page overflow; no hidden important content or global scrollbar hiding.
- [x] Improve legible type/contrast, semantic headings/landmarks, names and labels, keyboard navigation, visible focus, Escape and focus return, reduced motion and alternative chart/table data.
- [x] Automated axe-core plus manual keyboard/viewport review targeting important WCAG 2.2 AA criteria; not a formal accessibility certification.

### 7.6 — Performance

- [x] Profile largest chunks including static-dependency closure of entry and per-role routes. Review Ant Design/icon imports, explicit Chart.js registration instead of chart.js/auto where beneficial, route-level splitting and unnecessary dependencies. Avoid over-splitting.
- [x] Optimize heavy SVG/raster assets to appropriate efficient formats (WebP/AVIF where appropriate), responsive size, explicit dimensions and lazy loading below fold; verify font delivery and actual transfer. Remove proven unused resources.
- [x] Verify GraphQL deduplication/debounce, no unnecessary refetch and selectively defer heavy reads without weakening query limits, correctness or isolation.
- [x] Improve `scripts/check-client-bundle.cjs` to enforce meaningful measured budgets and preserve route deferral. Record before/after on same conditions, distinguish full route transfer from raw artifact size and Free-tier cold starts.
- [ ] Proposed provisional targets (not all attained; see PR D evidence) (finalize after 7.1, justify any revisions): initial JS raw <=700 kB; largest initial chunk <=500 kB; warm LCP <=2.5 s, FCP <=1.8 s, CLS <=0.1, TBT <=200 ms; Lighthouse performance desktop >=90, mobile >=80, accessibility >=95. Lab targets, not field SLA or guarantees.

### 7.7 — Frontend tests and quality assurance

- [x] Use the existing Node test runner for focused pure unit tests and pinned Playwright for real component/browser integration. Avoid a redundant Vitest/RTL stack; retain all backend tests.
- [x] Focused Node/browser tests: date/unit formatting, raw fraction aggregation, calendar range validation, status mapping, pagination, application filters/debounce, route metadata, query states, demo discovery/write guard, held/rejected/partial results. Existing report service tests cover monthly/category aggregation.
- [x] Representative E2E resident: charts/period, cards, contracts, applications; official: search/paging, selected resident, queues/archive/shelters; superofficial: official list plus shared workflows; company: report periods, owned shelters/bin/contract/rate and orders; association: occupants and scoped card relationships; admin: orders, shelters, owners and officials.
- [x] Desktop and mobile six-role paths, denied routes, logout/failed logout/held response/same-tab switching/reload/back-forward regressions; stale selected resident on route/param change; failed requests and empty/large data; no demo mutations and no false write successes; keyboard/a11y, overflow and no uncaught errors or unexpected 5xx.
- [x] Run critical UI/API against both baseline and enriched fixture profiles in isolated DBs; no writes to the hosted service. Maintain baseline backend integrity/reader checks and extended fixture validation.
- [x] Add checks to CI in a reproducible manner. Add targeted tests in every earlier PR rather than waiting until PR E.

### 7.8 — Portfolio documentation and release

- [x] Update README, ARCHITECTURE, DEVELOPMENT, DEPLOYMENT, WORKFLOWS, STABILITY, SECURITY and this plan with current stack, real demo behavior, actual before/after measurements, decisions, risks and results. Distinguish portfolio scope from legacy historical workflows.
- [x] Capture real screenshots of all roles and mobile, diagram architecture, link live/GitHub, summarize engineering decisions and verified improvements; no fabricated screenshots or claims.
- [ ] Run clean local verification and PR CI, review and merge, post-merge main CI, exact-SHA Render release and health/API/hosted UI checks per Stage 5 runbook. Record SHA, runs, deployment and results; manual fallback if auto-deploy fails. No schema/seed/config changes planned.

## Pull request breakdown and delivery order

| PR | Name | Stage 7 substeps | Scope |
| --- | --- | --- | --- |
| A | Frontend Architecture & Stability | 7.1, 7.2 | Audit and baseline, data correctness, fail-closed demo discovery/write UX, remove duplicate state/GraphQL, targeted regression tests. |
| B | Design System & CSS | 7.3 | Design tokens, shared UI and Ant Design theme, incremental Sass modernization. |
| C | UI & UX Modernization | 7.4 | Landing, role chooser, app shell and all six dashboards/views; read-only affordances. |
| D | Accessibility & Performance | 7.5, 7.6 | Responsive/mobile, WCAG-oriented checks, measured bundle/assets/query/loading optimization. |
| E | Testing, Portfolio & Release | 7.7, 7.8 | Broader tests and CI, final measurements, actual screenshots/docs, hosted verification and closure. |

A -> B -> C -> D -> E. Each PR is independently reviewable, runs its relevant new tests and existing CI, is reviewed/merged in sequence and leaves main functional and deployable. PR E is final comprehensive verification, not the first testing of earlier changes. The implementation branch/PR work starts only when requested. Rough engineering effort estimate: 7.1 2–3 h; 7.2 5–8 h; 7.3 4–6 h; 7.4 8–14 h; 7.5 3–5 h; 7.6 3–5 h; 7.7 5–8 h; 7.8 2–3 h; total 32–52 h (not a promise of agent elapsed time).

## Risks and dependencies

- P0: stale resident or report data, accidental write enablement, failed demo discovery. Preserve backend/DB barriers and cover negative/loading/delayed cases before visual work.
- P1: dead-code deletion and Sass/layout regression; reference audit, incremental changes, visual and role tests. Avoid new state libraries and unnecessary UI library migrations.
- P1: chunk fragmentation/requests and unmeasured optimization, role UI inconsistency, variable cold starts; common UI, comparable warm/cold benchmarks and documented budgets.
- P1: Stage 5 last documented high server runtime and moderate dev advisories; re-audit compatible patches, document unresolved risks/owner; no forced Apollo/Nexus migration or unsafe overrides. Keep trusted codegen inputs and read-only demo boundary. Remaining backend advisory migration is separate if incompatible.
- P2: last three inspected Render deploys were API-triggered despite CI-gated setting; automation root cause remains unconfirmed. Keep documented exact-SHA/manual fallback. No config modification is planned.
- Test instrumentation must not log secrets or real personal data. Baseline/portfolio profiles are synthetic isolated test environments; no live data modifications.

## PR A implementation and baseline — 2026-12-28

Base `96aff6e24cca0429fcab6a79b8606ef52f544cfc` (planning docs only on top of hosted release `d712ae4521ca7beb849302c30f260d2903fab7d1`). [Main CI 52300596129](https://github.com/fyrodems/trashbin-manager/actions/runs/52300596129) succeeded; hosted `/api/health` returned HTTP 200, `{"ok":true,"demo":true}` and that exact release header. No live data, infrastructure, migration or seed changed. Hosted browser sampling uses public synthetic login cookies and reads only.

### 7.1 measured baseline

Clean lockfile installs (root/client `--legacy-peer-deps`, server normal), Node 24.24.0, Vite 7.3.8, local Linux executor. Initial HTML-referenced JS: **780,164 B** raw, **217,664 B** gzip (Node zlib), 79 JS chunks, 2,030,922 B total JS, 64,186 B total CSS. Largest entry = 780,164 B. Build succeeds; Sass `@import` deprecations and Vite >500 kB chunk warning remain (PR B/D). These are artifact sizes, not network timings.

Live Chromium 158, Playwright 1.62.1, 1440×900, six isolated browser contexts; login first, navigation measured until `networkidle` (includes 500 ms idle window), axe on each dashboard, one sample per route through the executor proxy, cached entry after login. GraphQL count = observed responses, including identity and repeats; transfer = Resource Timing `transferSize`, includes headers, zero for cache hits, not full cold asset size. Screenshots captured locally of six synthetic dashboards, not portfolio-ready. No field/RUM or cold Render spin-up inference. Timing not directly comparable to local build artifact metrics.

| Role dashboard | Navigation ms | GraphQL responses | JS transfer B | CSS transfer B | axe violations (rule, impact, nodes) |
| --- | ---: | ---: | ---: | ---: | --- |
| resident | 13382 | 6 | 131588 | 2142 | aria-required-attr (critical, 1), aria-valid-attr-value (critical, 1), label (critical, 1), list (serious, 1), region (moderate, 2) |
| official | 7967 | 14 | 86824 | 1855 | label (critical, 1), landmark-main-is-top-level (moderate, 1), landmark-no-duplicate-main (moderate, 1), landmark-unique (moderate, 1), list (serious, 1), region (moderate, 2) |
| superofficial | 8008 | 14 | 86824 | 1855 | label (critical, 1), landmark-main-is-top-level (moderate, 1), landmark-no-duplicate-main (moderate, 1), landmark-unique (moderate, 1), list (serious, 1), region (moderate, 2) |
| company | 5140 | 2 | 160378 | 3057 | landmark-main-is-top-level (moderate, 1), landmark-no-duplicate-main (moderate, 1), landmark-unique (moderate, 1), list (serious, 1), region (moderate, 2) |
| association | 6868 | 4 | 160378 | 3057 | landmark-main-is-top-level (moderate, 1), landmark-no-duplicate-main (moderate, 1), landmark-unique (moderate, 1), list (serious, 1), region (moderate, 2) |
| admin | 6662 | 9 | 146471 | 4500 | label (critical, 1), landmark-main-is-top-level (moderate, 1), landmark-no-duplicate-main (moderate, 1), landmark-unique (moderate, 1), list (serious, 1), region (moderate, 2) |

| Role | Route | Navigation ms | GraphQL responses | JS transfer B | CSS transfer B |
| --- | --- | ---: | ---: | ---: | ---: |
| resident | `/profile` | 5353 | 9 | 71483 | 4622 |
| resident | `/statistics` | 4415 | 2 | 101414 | 1641 |
| resident | `/cards` | 8102 | 4 | 12407 | 2567 |
| resident | `/applications` | 7968 | 3 | 7672 | 1850 |
| official | `/users` | 5446 | 2 | 69492 | 745 |
| official | `/create-user` | 4263 | 4 | 22019 | 3661 |
| official | `/dumpster` | 4817 | 2 | 57663 | 2760 |
| official | `/archived-applications` | 4989 | 2 | 7535 | 2402 |
| superofficial | `/users` | 4451 | 2 | 69492 | 745 |
| superofficial | `/officials` | 4570 | 2 | 21436 | 1962 |
| superofficial | `/dumpster` | 5108 | 2 | 63104 | 4009 |
| superofficial | `/archived-applications` | 5058 | 2 | 7535 | 2402 |
| company | `/company-profile` | 4415 | 5 | 58902 | 3450 |
| company | `/company-dumpsters` | 5723 | 2 | 28297 | 2628 |
| company | `/cards` | 7482 | 3 | 11517 | 2435 |
| company | `/card-orders` | 3878 | 2 | 64877 | 1638 |
| association | `/company-profile` | 3680 | 2 | 58902 | 3450 |
| association | `/company-occupants` | 3889 | 2 | 65093 | 724 |
| association | `/company-dumpsters` | 4673 | 2 | 26935 | 2628 |
| association | `/cards` | 6985 | 3 | 11517 | 2435 |
| association | `/card-orders` | 3611 | 2 | 11585 | 1638 |

Official `/home`: seven distinct application operations before; three identical address selections with different operation names. The extra observed responses in the hosted sample are not seven distinct queries. Both official roles now initiate five application operations (one address operation), tested on isolated DB; identity remains separate.

Lighthouse 13.9.1, Chrome 158, navigation to hosted `/login` on the same release; one desktop and one simulated mobile default-throttled run, separate fresh browser processes, warm service, through executor proxy. Scores are lab snapshots, not guarantees. Accessibility 100 on login does not cancel dashboard axe findings.

| Profile | Performance | Accessibility | FCP | LCP | CLS | TBT | Speed Index |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 87 | 100 | 0.60 s | 0.87 s | 0.1034 | 0 ms | 4.18 s |
| Mobile | 78 | 100 | 1.87 s | 3.69 s | 0.0008 | 122 ms | 10.29 s |

Reproduce bundle with `npm ci --prefix client --legacy-peer-deps`, `npm run build --prefix client`, `node scripts/check-client-bundle.cjs`. For local browser sampling run `scripts/profile-frontend.cjs` with Playwright 1.62.1 and @axe-core/playwright installed externally, `NODE_PATH` pointing to their node_modules and `SMOKE_URL` pointing to an isolated demo. Lighthouse CLI 13.9.1 with `--only-categories=performance,accessibility --preset=desktop` or default mobile, `--output=json`; keep Chrome, throttling and proxy/network constant. Repeat multiple cold/warm runs, authenticated Lighthouse, detailed module graph and font/image transfer comparisons in PR D before setting final budgets; this initial audit is single-sample, not a statistical baseline or a WCAG certification. Do not retain synthetic identity payloads in performance logs.

Static inventory at base: `bcryptjs-react` and `cross-env` have no references outside dependency manifests/lockfile; remove only after dependency/CI review in B/D. `smietnikomatWithBg.svg` (1,275,053 B) and `screwdriver-icon.svg` (7,679 B) have no filename references under client source. Larger referenced assets are `appPreview.svg` 6,430,746 B, `videoplayer.svg` 5,628,576 B, `mainBannerImg.png` 2,096,444 B, `smietnikomatWithBg.png` 1,975,329 B, `availability.svg` 1,834,625 B and `smietnikomat-offer.png` 1,400,549 B. Actual landing transfer and conversion are D. `OfficialPanelUserContracts` is intentionally not mounted (commented call); leave legacy write flow disabled. Unused company bin lazy query removed. Other candidate dead components need import-graph review before deletion (B). Do not delete assets based solely on a filename scan.

Fresh npm audit on all six trees (2026-12-28): root full/prod **0/0**; client full **3 moderate**, prod **0**; server full **1 high + 2 moderate**, prod **1 high** (same advisory families as Stage 5). No critical findings; no forced update or lockfile change. Maintain trust boundaries and review compatible dependency updates separately.

### 7.2 implemented changes

- Selected resident result is current-operation only, validates positive GraphQL Int route ID and returned identity; loading/error paths do not render previous data. No-cache for parameter-sensitive resident, search, applications and filtered reports. Cards/dumpsters/orders use operation results instead of copied state; current auth retains fail-closed read and document replacement.
- Seven applications tabs derive counts from five operations; one address document, three type filters, shared refetch; debounced input hides stale results immediately, preserves paging and clears prior filtered UI. Generated documents rebuilt, schema unchanged. Resident contracts rendered once. Identity and dashboard reads that share overlapping unkeyed Apollo root objects use no-cache to prevent partial cache replacements from triggering repeat identity/report requests. Company report date selection stores parameters rather than Apollo response; no selected-period fallback to unrelated all-time data on error.
- Explicit demo discovery state: HTTP and JSON shape validation, shared single flight, retry, no legacy login/registration on failed or unknown discovery. Direct registration redirects in demo, direct create-user is read-only, guest recovery remains disabled. Legacy mutation-only forms are not mounted; write action triggers disabled; confirmation and form modal guards; Apollo link rejects non-query operations unless discovery explicitly confirms local non-demo. Existing API/DB auth, role scopes, rate limits, session document replacement and reader grants unchanged. This client policy is not a security boundary.
- Added `scripts/test-stage7a-ui.cjs` to existing CI: failed/malformed discovery and retry, direct registration/create user, exactly five application operations and one address query on filter, delayed rejected resident result, one contract panel, disabled password action and no mutation traffic; partial company shelter response and failed admin orders response must show error (not empty), followed by successful retry. Existing six-role E2E found an initial debounce/pagination race and it was fixed. A later repeat exposed a transient loading-state timing assumption in the contract assertion; wait for its actual controls before counting. Local PostgreSQL 16.16: migrations, two baseline seeds, backend boundary tests, portfolio integrity/idempotency, independent DB read-only gate, six-role API smoke and all six browser smoke scenarios passed on implementation; PR CI must still verify exact committed revision.

### Local comparison and remaining limitations

Before and first PR A implementation were run against the same disposable PostgreSQL 16.16 enriched data, HTTP loopback, Chromium 158, new context per role, API cookie login then cold dashboard navigation. One sample each; route timing includes the networkidle delay. The first implementation measured a regression on resident requests (6 → 9), so the final revision separates overlapping unkeyed Apollo results using `no-cache` for the affected identity/dashboard reads. This is a data correctness decision, not a blanket recommendation to disable caching.

| Role | Base dashboard requests (including auth) | First PR A implementation requests | Base navigation ms | First implementation navigation ms |
| --- | ---: | ---: | ---: | ---: |
| Resident | 6 | 9 | 1118 | 1017 |
| Official | 12 | 6 | 1208 | 841 |
| Superofficial | 12 | 6 | 1152 | 796 |
| Company | 2 | 2 | 780 | 863 |
| Association | 4 | 4 | 800 | 907 |
| Admin | 9 | 6 | 941 | 1149 |

First implementation results are explicitly intermediate, not the final revision's performance. Final source build: 776,573 B initial HTML-referenced JS raw (−3,591 B), 218,091 B gzip (+427 B), 79 JS chunks, 2,027,324 B total JS. Initial raw budget passes; no claim of universal performance improvement. The account session replacement boundary and server/DB protections remain unchanged. Full authenticated mobile runs and repeated controlled comparable timing samples remain PR D.

### Deferred findings

| Priority | Finding | Next PR |
| --- | --- | --- |
| P1 | Dashboard axe critical input labels/invalid ARIA and serious list structure; duplicate main landmarks; mobile keyboard/overflow not yet audited comprehensively. | D (7.5); styles/primitives B |
| P1 | `CompanyReportErrors` hardcodes a successful technical-state message instead of real status; remove misleading placeholder or derive from scoped data. | C (7.4) |
| P1 | Large landing assets, deprecated Sass, shared chunk, actual cold/warm authenticated performance; no forced dependency changes. | B/D |
| P1 | Other older secondary lists still need a systematic error/pagination UX review; PR A also removed copied data from admin officials/dumpsters, superofficial officials and archive views. Continue review without re-enabling writes. | B/E; prioritize error-state regressions |
| P2 | Broader mobile/role interaction audit, manual keyboard, screenshots and exact release verification after all PRs. | D/E |

PR A is not the Stage 7 release. No production readiness assertion. Owner approved merge; PR #8 is merged. Remaining baseline limitations: repeated runs, authenticated desktop/mobile Lighthouse on all roles, cold-vs-warm Render measurement, source module dependency closure and full route accessibility are not complete; record results in D/E. Existing Stage 7 acceptance checklist stays open.

## Definition of done

- [ ] Client codegen reproducible, typecheck/build clean, crucial duplication and stale-state problems fixed, Sass/UI consistent.
- [ ] All six role dashboards and meaningful read workflows remain functional, landing and role selection accurately describe demo, all view states readable and read-only operations clear; no deliberate security regressions.
- [ ] Mobile/tablet/desktop and accessibility checks pass defined scope; no new critical/serious automated a11y issues on tested views, keyboard/manual verification recorded. No blanket accessibility certification.
- [ ] Comparable before/after performance results, meaningful enforced budgets and documented target exceptions; no unsupported efficiency claims.
- [ ] Unit/component/E2E suites, both seed profiles, all existing build, API, database integrity, permission, scope and session tests pass. No old-role or stale selected-resident data, unauthorized access or demo writes.
- [ ] README/docs/showcase updated with genuine screenshots and evidence; all PRs reviewed/merged, exact main CI green, exact SHA on Render, hosted verification and visual QA pass; residual risks documented.
- [ ] Record final release SHA, CI run, Render deploy, verification date/results and any limitations here before marking Stage 7 done.

## Remaining after Stage 7

Stage 8 is optional for the portfolio target and requires a separate approval. It covers object-level authorization and positive/negative write tests, transactional state changes, normalized tenant/card/rental/history constraints, PIN and recovery design, token revocation/lifecycle and historical secret review, distributed traffic controls before multi-replica scaling, production observability and backup/restore, privacy/retention/access audit/incident response, independent security review and a separate real-data release decision. See [Stage 4 roadmap](STAGE4.md) and [SECURITY](SECURITY.md). Stage 7 completion does not certify production or real-data readiness.


## PR B — Design System & CSS (7.3), 2026-12-28

Base: PR A merge [c907ec7](https://github.com/fyrodems/trashbin-manager/commit/c907ec7382fb82c4bd1519791508dcadc8ed2c81), [main CI 52305742332](https://github.com/fyrodems/trashbin-manager/actions/runs/52305742332) successful. PR A is code-complete and merged on owner approval; incomplete measurement coverage is explicitly carried into PR D/E. Stage 7 overall remains open.

### 7.3 implementation

- Single source of truth: `client/src/styles/designTokens.json`. `node scripts/generate-design-tokens.cjs` generates `tokens.scss`; CI rejects divergence with `--check`. `styles/theme.ts` supplies the existing Ant Design brand/font/control theme from the same tokens. Colors, spacing, radius, border, typography, focus and breakpoints are reusable, without redesigning layouts or changing breakpoints.
- All local Sass imports migrated to namespaced `@use`. The two remaining imports are CSS imports for normalize.css and Inter web fonts; intentionally retained. Shared application panel styling replaces overlapping resident/official archive/pagination rules; remove four empty files after reference checks and obsolete status styles. No dependency or lockfile change.
- `components/ui/`: PageHeader, ReadOnlyNotice, StatCard, DataSection, StatusBadge, LoadingState, ErrorState, EmptyState and compact empty state. QueryState continues to be available through its legacy import; compact empty state is separate so the entry chunk does not pull in Result/Alert/Spin. Shared status text is retained for all 28 IDs, with accessible semantic colors and neutral unknown status (`Brak danych`). No status business logic changed. Existing admin/company card-order lists, user applications, official archives and resident search reuse StatusBadge.
- Shared date formatting uses UTC calendar dates, zero-padded DD.MM.YYYY and invalid-date fallback; presentation only (form dates and GraphQL arguments unchanged). Shared mass conversion g/kg/t and Polish number formatting in reports/rates; existing chart numeric values retain two-decimal conversion. Retain the current layout and role paths, centralize modal button radius in theme.
- No new global state/hooks, redesign, changes to GraphQL schema/queries, auth, role permissions, DB, migration, seed or Render settings.

### Build measurements

Same local Node/Vite environment and A build as the visual comparison. Raw bytes, gzip via Node zlib; no network or Lighthouse inference.

| Artifact | PR A build | PR B build |
| --- | ---: | ---: |
| Initial entry JS raw | 776,573 | 777,100 |
| Initial entry JS gzip | 218,091 | 218,368 |
| All JS raw | 2,027,324 | 2,027,054 |
| JS chunks | 79 | 81 |
| All CSS raw | 64,186 | 61,911 |

Sass local import deprecations: eliminated. Vite >500 kB chunk warning remains (D). A first implementation grew the entry to 830,054 B; splitting the compact empty state from heavier query components removed that regression. Remaining visual differences are intentional status/focus styles and localized dates/numbers, not layout redesign.

### Verification and limitations

- `node --experimental-strip-types --test scripts/test-stage7b-design.cjs`: token synchronization, all status IDs/unknown, UTC and invalid dates, numerical mass conversions/Polish formatting.
- `scripts/test-stage7b-ui.cjs`: six roles, desktop 1440×900 and mobile 390×844, existing dashboard data, demo notice styling, company/association cards and admin status labels. Optional isolated `BASELINE_URL` + `SCREENSHOT_DIR` capture before/after screenshots; no live writes, no persistent synthetic identity screenshots in Git. These are sample visual checks, not a pixel-golden suite (charts animate and session/UI timing may differ).
- Existing API, UI and PR A regression checks remain in CI. CI additionally runs both new B tests. The full suite includes server build, migrations and seed only on ephemeral CI PostgreSQL, backend boundary tests, portfolio and DB read-only proof.
- Follow-ups: **C/P1** comprehensive layout, landing and responsive role redesign; **D/P1** complete contrast/keyboard/overflow audit, repeated performance measurements and chunk optimization, remaining legacy inline/third-party styles and unused asset/dependency review; **E/P1** comprehensive visual golden coverage, secondary routes and adverse state verify. Existing legacy styles and report/chart labels outside the migrated components remain for planned follow-up; no claim of WCAG certification. Investigate repeated missed Render automatic deploy events in release reliability follow-up (E).
- PR B is independently reviewable. Owner approved merge; the 7.3 implementation checklist is complete. Remaining broader style/visual/accessibility work stays in C/D/E. Do not mark Stage 7 complete.

PR A release: Render deployment [dep-dcp6e2rrjlhs7381tojg](https://dashboard.render.com/web/srv-dcntd8e8bjmc738h55e0/deploys/dep-dcp6e2rrjlhs7381tojg) live, 2026-12-28 14:42:59 CET; automatic trigger did not start, so latest main was manually deployed after exact SHA and CI verification. The specific-commit option would disable auto-deploy and was not used. Health verification passed with exact release header on first attempt. No snapshots were needed.


Final local verification: codegen unchanged, typecheck/build/bundle checks, 12 existing unit tests plus 4 design tests, API smoke, all six existing browser roles and PR A regression passed. All twelve B design scenarios passed against isolated read-only runtime. 24 A/B dashboard screenshots show 0–1.48% pixels with a channel difference >20, attributable primarily to canvas animation timing; sampled desktop/mobile layout visually preserved. A first concurrent local test run hit the expected 30/min login throttle. A subsequent CI push run on the initial B revision exposed an orphan npm child reusing port 4000; CI now uses direct node processes and tests B on its own port 4002, without weakening any app limit. Hosted PR A smoke passed all six roles, demo guards and cross-role isolation.


### PR B closure

Owner approved merging [PR #9](https://github.com/fyrodems/trashbin-manager/pull/9) on 2026-12-28. The final application revision `90d0282145b25f1c7a92bb984c18f0cd5491c1ba` passed both [PR CI 52308387388](https://github.com/fyrodems/trashbin-manager/actions/runs/52308387388) and [push CI 52308379903](https://github.com/fyrodems/trashbin-manager/actions/runs/52308379903). This closure edit is documentation-only; the merged PR description records the exact post-merge CI, Render release SHA, deployment and hosted verification once confirmed. No redesign or work from 7.4–7.8 is included. Stage 7 remains open.


## PR C — UI & UX Modernization (7.4)

- The approved light municipal layout uses the existing BAL logo and design tokens. Navigation has an explicit dashboard link, role-scoped links, selected-route semantics, and a mobile disclosure with Escape and focus return. Demo-only write routes remain guarded and the create-account link is omitted in demo.
- The landing page uses a genuine resident dashboard capture from the implementation, recorded with scoped synthetic demo reads. The login page presents six roles with descriptions, discovery retry and selection feedback. Legacy write and recovery behavior remains subject to existing guards.
- Resident reports, cards and contracts use independent query states. Official roles keep the existing five application reads and display the selected category using a labeled control. Company and association reports identify their period and separate scoped resources and historical totals. The unsupported positive technical-status message was removed. Administration prioritizes orders, followed by shelters/owners and accounts. Secondary views use a common surface and horizontal overflow stays local to tables.
- Regression coverage extends the existing design suite with landing image and CTA, six-role desktop/mobile navigation, keyboard dismissal, landmarks, page overflow and no client mutation requests. Existing scope and session regressions remain active.
- **D / P1:** audit remaining legacy controls, chart alternatives and contrast across secondary workflows, expand real-device viewport coverage, measure network transfer and optimize the large initial chunk. **E / P1:** broaden visual and error-state coverage and complete portfolio/release documentation. **E / P2:** investigate missed Render auto-deploy events. No production-readiness claim.

## PR D — Accessibility & Performance (7.5–7.6), 2026-12-29

Base: PR C merge `97e4fb2181f2689439855549c64542405b508852`. No server, schema, seed, authorization, session, infrastructure or live database changes. Existing read-only and scope boundaries are unchanged.

### Accessibility and responsiveness

- Retain the approved municipal design; use responsive description/table/card grids rather than viewport snapshots. At 320–479 px, allow controls to wrap and constrain long content to its container. Keep list semantics, skip navigation and focus-return behavior. Reduced-motion CSS and non-animated report charts avoid unnecessary movement.
- Native labeled status/contract selects replace the old rc-select controls that produced critical missing/invalid ARIA attributes. Input labels are associated with unique IDs. Progress indicators identify the waste fraction and full/total bins in text, not just color. More legible primary buttons, statistic descriptions and table headings; preserve disabled writes. A yearly report now uses a semantic, keyboard-scrollable data table with textual fraction labels. Line/bar charts expose the actual plotted series and units in expandable tables; donut retains its existing values list. No added data requests.
- Local Chromium 158, axe-core via `@axe-core/playwright@4.10.2`, isolated enriched synthetic database and independent reader role. `scripts/test-stage7d-ui.cjs` passed 50 page/viewport checks: landing and login, every role dashboard at 320, 479, 768, 1024, 1440, 1920 CSS px, and selected secondary paths at 320 px. Zero critical/serious axe violations on tested views, no page overflow or page exceptions, no mutation requests, keyboard skip-to-main, menu Escape/focus return and chart table expansion pass. One moderate heading-order item on company profile remains. Tests use viewport emulation, not physical devices or a full WCAG certification. Unopened legacy forms, expanded secondary modals and complete assistive-technology testing are outside this sample. CI retains previous role, session and scope coverage and adds D's exact reproducible regression.

### Bundle, assets and transfer

Vite manifest static dependency closure (unique emitted JS files, raw and Node zlib gzip). Same Node 24.24/Vite 7.3.8, lockfile builds. The shell is lazy for non-landing routes, React runtime is a stable shared chunk, Chart.js registers only needed chart types/elements/plugins, and direct login initiates discovery/chooser loading alongside the shell. No change to HTTP or GraphQL request semantics. Login preload is limited to direct `/login` paths, and errors continue to fail closed. Auth/session isolation unchanged. No chunk-size warning after D.

| Artifact | C base raw bytes | D final raw bytes |
| --- | ---: | ---: |
| Initial JS closure | 774,203 | 527,508 |
| Largest initial chunk | 774,203 | 384,586 |
| Total JS | 2,004,474 | 1,978,757 |
| Landing closure | 776,325 | 532,368 |
| Login closure | 986,382 | 981,351 |
| Resident dashboard closure | 1,216,547 | 1,189,131 |
| Official/superofficial dashboard closure | 1,109,203 | 1,111,059 |
| Company/association dashboard closure | 1,360,891 | 1,333,576 |
| Admin dashboard closure | 1,360,374 | 1,363,039 |

Initial gzip 217,640 → 137,343 bytes (−36.9%); initial raw −31.9%. Chunk count 80 → 93; slight growth in some authenticated full closures is the cost of accessible table/control changes, not claimed as a route speedup. Enforced entry budgets ≤700 kB raw, ≤500 kB largest, ≤175 kB gzip and separate measured representative route ceilings (landing 600 kB; other routes 1.1–1.5 MB). `node scripts/check-client-bundle.cjs` walks all static imports rather than only HTML references. The 32 kB WebP resident screenshot introduced in C remains appropriately sized with explicit dimensions. Heavy legacy landing assets are not emitted/referenced by active landing; do not delete reachable legacy-source assets only to change repository size. Inter is self-hosted as pinned OFL variable font (no third-party font request), swap display, browser chooses Latin and Latin-ext subsets. Combined observed font transfer ~131 kB on first navigation; baseline cross-origin font transfer could not be measured fairly, so do not claim a net reduction in font bytes. Repeat navigation transfers only revalidation headers. No unnecessary dependency or infrastructure migration.

### Controlled browser comparison

`node scripts/profile-stage7d.cjs` with external pinned Playwright and local Chromium, same PostgreSQL 19 beta embedded test fixtures (CI uses PostgreSQL 16), same read-only app process, same 390/1440 viewports and reduced motion, fresh browser context per role + second navigation with warm browser cache. 32 observations each for C and D (intermediate D before final direct-login prefetch; exact final entry sizes above). Loopback, no network/CPU throttling; no inference about Render cold starts or field performance. Transfer bytes include response headers; `longTaskBlockingMs` is not Lighthouse TBT. Landing cold JS transfer 776,925 → 533,769 B (both widths); login following landing requires 216,679 → 459,331 B of additional JS because shell was deliberately deferred; full login closure is slightly smaller. Dashboard cold JS transfer moves roughly with full closures. GraphQL operations on cold dashboards including CurrentUser unchanged: resident 4, official/superofficial 6, company 2, association 3, admin 4. No query budget or cache-isolation weakening; no blanket cache changes. Example first-navigation mobile LCP 224 → 92 ms on landing; admin 180 → 128 ms, company 280 → 292 ms, showing mixed route results. Some dashboard cumulative shifts still exceed 0.1 (resident ~0.16, company ~0.20, admin ~0.20 mobile and ~0.32 desktop); skeleton/layout reservation and repeat authenticated Lighthouse remain E follow-up rather than concealing misses.

Lighthouse 13.9.1/Chromium 158, default simulated mobile and desktop preset, loopback `/login`, one navigation each, first D revision before direct-login parallel preload. Desktop performance 96 → 95, accessibility 100 → 100, FCP 0.44 → 0.21 s, LCP 1.34 → 1.49 s, CLS 0 → 0.006, TBT 0 → 0 ms. Mobile performance 64 → 66, accessibility 100 → 100, FCP 5.08 → 4.14 s, LCP 6.98 → 7.96 s, CLS 0.006 → 0.006, TBT 20 → 7 ms. Mobile LCP/performance targets remain unmet in this throttled sample; no universal speedup claim. Repeated hosted/physical-device measurements and authenticated Lighthouse are explicitly deferred to E. Do not equate local artifact improvements with mobile/field SLA.

Reproduce: `npm run build --prefix client`, `node scripts/check-client-bundle.cjs`, optionally `BUNDLE_REPORT_ONLY=1 node scripts/check-client-bundle.cjs /path/to/old/dist` (build with `--manifest`). Run `SMOKE_URL=... NODE_PATH=... node scripts/test-stage7d-ui.cjs` and `node scripts/profile-stage7d.cjs` against disposable identical synthetic demo fixtures. Full PR/main CI, exact-SHA deploy verification and residual risk documentation remain required. Stage 7 remains open for E; no production readiness/certification claim.

PR CI identified a race when the parallel demo-discovery request failed between the component render and effect execution. The effect now checks the current discovery snapshot before attempting a request, so failure remains fail-closed until an explicit retry. The A regression intercepts all failed discovery responses and requires exactly one request before retry; no write guard or server policy changes. The final direct-login prefetch revision (before this small race guard) measured desktop 95 / accessibility 100 / LCP 1.53 s / FCP 0.205 s / CLS 0 / TBT 0 ms; mobile 65 / accessibility 100 / LCP 7.86 s / FCP 4.26 s / CLS 0 / TBT 82 ms. Mobile target still unmet; no performance claim based on this timing variation.


## PR E — Testing, Portfolio & Release (7.7–7.8), 2026-12-29

Base: D merge `dc6065928a5432625b69ddce5d5801d0db53f90f`, [main CI 52415555696](https://github.com/fyrodems/trashbin-manager/actions/runs/52415555696) green, Render deploy `dep-dcpn2avb9u1s7383mlf0` live and exact-SHA API/guards verified. No changes to server code, dependency lockfiles, migration, seed, live DB, reader permissions or Render settings.

### Implementation and regression coverage

- Isolate the demo chooser and guest header from the authenticated Ant Design shell and legacy local credential form. Local login is lazy and available only after explicit non-demo discovery. Preserve the idle-logout explanation and authentication/document boundary. Tests ensure malformed/failed discovery remains fail-closed and explicit local configuration renders the local form without submitting credentials.
- Resident applications, company addresses/orders and cooperative occupants distinguish loading/error/empty from successful reads, with no copied query state or stale error data. Address paging now counts filtered addresses, clamps the page and resets on category changes. Fix company-profile heading order. Keep known scoped statistics visible while the report loads; reserve dashboard regions to reduce layout movement. Share raw waste fraction aggregation before rounding. Report date controls use native labeled calendar-day inputs with inclusive ISO dates and no local-time conversion; the disabled historical write forms retain their legacy date contract.
- New `test-stage7e-unit.cjs` tests filtered paging, raw fractions and inclusive valid calendar ranges. Existing Node tests cover formatters, status, token consistency, backend report scope, query budgets and integrity. Real components tested by pinned Playwright rather than introducing a duplicate Vitest/RTL harness. `test-stage7e-ui.cjs` exercises all six roles, selected workflows, date request variables, filters, selected resident back/forward, contract panels, disabled writes, error/retry and desktop/mobile navigation. It asserts no GraphQL mutation requests, page exceptions or unexpected 5xx. Existing smoke tests retain denied routes, logout/failed logout, held responses, same-tab role replacement and reload; Stage 7D retains axe and keyboard/overflow checks. Scope: representative demo reads, not exhaustive legacy write/modal coverage.
- CI now runs critical reader DB/API/UI checks on the baseline before enrichment, scope/integrity tests and idempotent enrichment, then existing and expanded API/UI tests on the enriched profile with independently granted read-only runtime credentials. Screenshot artifacts use a temporary runner path, seven-day retention. Manual hosted workflow adds representative UI reads after the exact-SHA health/API gates. The scheduled job remains a sampled health check.
- Actual 1280×800 desktop screenshots for guest landing, chooser and six dashboards, plus 390×844 resident mobile, are in `docs/screenshots/`. Captured from isolated enriched synthetic data in Chromium 158, visually reviewed; final date-input change does not affect the captured dashboard state. README includes the live link, architecture diagram, role previews and measured engineering decisions; all eight documentation areas updated.

### Performance and accessibility findings

Final build, Node 24.24/Vite 7.3.8, Vite manifest unique transitive static JS closure, gzip via Node zlib:

| Artifact | D raw bytes | E raw bytes |
| --- | ---: | ---: |
| Initial JS | 527,508 | 530,172 |
| Largest initial chunk | 384,586 | 387,250 |
| Landing closure | 532,368 | 533,125 |
| Public demo login closure | 981,351 | 535,234 |
| Resident dashboard | 1,189,131 | 1,189,793 |
| Official/superofficial dashboard | 1,111,059 | 1,111,807 |
| Company/association dashboard | 1,333,576 | 1,175,709 |
| Admin dashboard | 1,363,039 | 1,363,610 |
| Total JS | 1,978,757 | 1,960,130 |

Login −45.5% raw closure and company/association −11.8%; initial raw remains −31.5% relative to C. Initial gzip 138,699 B; login gzip 141,359 B. Enforced login raw budget 650 kB and company dashboard 1.25 MB (previously 1.1 MB and 1.48 MB respectively). The budget calculation excludes the now-deferred legacy local credential form and authenticated shell from the public chooser; it includes static imports actually reached by each route. No Vite chunk warning. Other authenticated closures are slightly larger; no universal speedup claim.

Local Chromium 158, enriched PostgreSQL 19 beta (CI PostgreSQL 16), loopback, 390/1440 CSS px, one first and one repeat navigation per role/guest path (32 observations each for D and an E revision before the native date input). Same data and browser conditions; no CPU/network throttle in this profile. Landing-followed-by-login incremental JS transfer 459,331 → 6,115 B on both widths. Cold dashboard operation counts identical (resident 4, officials 6, company 2, cooperative 3, admin 4 including CurrentUser). First mobile CLS resident 0.163→0.021, company and cooperative 0.195→0.006, admin 0.202→0.158; first desktop admin 0.503→0.062, cooperative 0.189→0.004. Desktop resident (0.139), superofficial (0.101) and mobile admin (0.158) still exceed 0.1 in the sample. Timing varies, and these are lab samples, not field SLA. No claim that all dashboard shifts are solved.

Lighthouse 13.9.1/Chromium 158 at loopback `/login`, simulated mobile and desktop presets, two runs per preset of E before the date control change (guest route unchanged in substance). Mobile performance 82/82, accessibility 100/100, FCP 1.78/1.79 s, LCP 4.82/4.81 s, CLS 0/0, TBT 48/58 ms. Desktop performance 99/99, accessibility 100/100, FCP 0.41/0.37 s, LCP 0.99/0.95 s, CLS 0/0, TBT 41/0 ms. D recorded mobile performance 65 and LCP 7.86 s, desktop 95; E meets the mobile score goal, though throttled mobile LCP still exceeds 2.5 s. Loopback repeat login LCP 100–128 ms (unthrottled) is not evidence that warm hosted/mobile LCP meets target. Physical-device, repeated hosted throttled benchmarks and formal WCAG conformance remain outside this portfolio release. Stage D's automated 50 checks repeated on E: zero serious or critical violations and zero moderate findings in that tested sample. Final CI reruns the same checks after date changes.

### Dependency and operational exceptions

2026-12-29 audit: client runtime 0, full 3 moderate; server runtime 1 high, full 1 high and 2 moderate. Automatic server audit fix dry run proposes transitive `@graphql-tools/utils` 12.0.1 → 10.10.0 plus a new dependency, not a forward patch; no forced downgrade. Client codegen suggestion is a major downgrade. No change to lockfiles; maintain trusted inputs and reader boundary. Compatible forward patches and independent review remain future maintenance. Render CI-gated automatic deployment missed A–D despite enabled configuration; integration root cause not confirmed. Exact-SHA manual fallback documented; do not silently change infrastructure or credentials.

### Release gate

PR E completes the planned implementation for portfolio scope with the documented provisional performance target exceptions. Keep Stage 8 separate. The final PR conversation is the release ledger (exact merged SHA, PR/main CI, Render deploy ID, public exact-SHA health, all role API and hosted UI checks, and any remaining exceptions). A green PR alone is not a deployed Stage 7 release. No production or real-data certification.
