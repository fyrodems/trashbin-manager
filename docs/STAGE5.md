# Stage 5 — release reliability, sessions and dependency risk

## Scope and acceptance plan

Keep the six synthetic roles, PostgreSQL reader credential, public read-only
gate, role scopes and GraphQL contract. No migration or real-data/write release
is required. Stage 5 is complete only after the PR CI passes, the release
procedure has been exercised against the exact merged commit on Render, and
the deployment/hosted smoke evidence is recorded.

| Workstream | Acceptance |
| --- | --- |
| Sessions | Same-tab login/logout, failed-logout retry, delayed reads, cookie clearing, role switch, reload and denied routes across all six roles. |
| Dependencies | Audit both full and production lockfile trees; accept only supported fixes and document unresolved risk. |
| Observability | Fixed HTTP outcomes/latency (including aborts and 429), GraphQL execution error counts, health with release identity, sampled health and manual release verification workflow. |
| Release | Verify service settings/integration, gate on green main CI, confirm deployed SHA and smoke, document manual fallback and rollback. |

## Session changes

Stage 4 observed an intermittent stale identity after logout. Code inspection
found that the previous logout used Apollo `resetStore()`, which refetches all
active protected queries *after* clearing the cookie. The mobile logout also
navigated before the request finished. These are concrete race opportunities;
they do not prove the exact cause of the earlier hosted symptom.

A successful demo login or logout now replaces the document, creating an
entirely new Apollo cache and discarding old observers and outstanding reads.
A shared transition prevents simultaneous cookie changes from this document.
Failed logout is surfaced as retryable; it does not pretend the user logged
out. The mobile button no longer wraps a navigation link. Auth identity comes
from a network read; loading/error states do not expose retained data.
Back/forward-cache restores are hidden and reloaded. HTML is served no-store;
static asset caching is unchanged. The idle-timeout notice survives the
document boundary through a non-sensitive sessionStorage flag.

The full JWT remains valid until expiry if captured before logout; this is
not credential revocation or a cross-tab session redesign. Cookies are still
HttpOnly, Secure in production, SameSite=Strict, path=/, with no demo
refresh session. Browser regressions use an isolated database, a failed
logout request and a held response, then verify every role can switch to
another role in the same browser context. This is representative coverage,
not proof that all UI workflows are isolated.

## Dependency assessment

Audit on 2026-12-27 (advisories and transitive counts can change):

| Dependency tree | High | Moderate |
| --- | ---: | ---: |
| Client production | 0 | 0 |
| Client full | 0 | 3 |
| Server production | 1 | 0 |
| Server full | 1 | 2 |

- [GHSA-c4qx-w738-7hr3](https://github.com/advisories/GHSA-c4qx-w738-7hr3):
  Apollo 5.5.5 resolves its nested GraphQL Tools utils to 12.0.1. The affected
  function is `mergeIncrementalResult`. The app uses a local Nexus executable
  schema (no remote schema stitching, gateway or user-controlled execution
  result path); inspection found no direct invocation of that function in the
  application or Apollo server's compiled code. This limits the apparent
  exposure; it does not establish non-exploitability.
- A normal, non-forced `npm audit fix` selected utils 10.10.0, which removed
  that advisory but introduced the high [GHSA-7mx3-vvmw-hjmv](https://github.com/advisories/GHSA-7mx3-vvmw-hjmv)
  for `mergeDeep`. Restored the existing lockfile rather than trading a high
  vulnerability for another. 12.0.2 is outside Apollo 5.5.5's declared range;
  Apollo 6 requires GraphQL 17 while Nexus 1.3 supports GraphQL 15/16.
  **Follow-up owner: repository maintainer.** Monitor compatible Apollo 5
  patches; otherwise plan a supported schema/runtime migration in stage 6.
  Maintain demo guards and do not enable remote schema stitching or real data.
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
  and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
  affect minimatch 10.2.6 under graphql-config 6 and nodemon 3.1.14. Both
  require minimatch 10 and no patched 10.x is available in the registry
  snapshot. Audit suggests a forced toolchain downgrade; do not do this.
  Keep glob inputs trusted and the dev server local; no affected runtime
  dependency. **Owner: repository maintainer**, recheck with the next
  codegen/dev-tool updates. No unsupported override or lockfile change.

## Observability and release

- `demo_request` structured records contain fixed endpoint category, status,
  outcome (ok, rejected, throttled, error, aborted), durationMs. A disconnect
  emits at most one record. `demo_graphql_errors` counts denied, invalid and
  internal errors even when HTTP returns 200; no query text, error messages,
  cookies, identifiers, path variables or IPs are logged by these reporters.
- `/api/health` checks the demo DB and returns a validated full commit SHA in
  `X-Release-Commit` when Render provides `RENDER_GIT_COMMIT`. Its existing
  JSON contract is unchanged. Health failure is 503, not readiness.
- [Hosted demo verification](../.github/workflows/hosted-demo.yml) provides
  a scheduled daily health sample (not continuous uptime or keep-alive) and
  a manual release check for a supplied exact SHA followed by all six role
  API smoke tests. It tolerates a cold start for roughly three minutes; retries
  logged before successful health are not downtime proof. A failed workflow
  is actionable; enable failed-workflow notifications in GitHub and Render
  deploy-failure notifications for the maintainer. Delivery settings are
  account-specific and must be confirmed.
- Use Render metrics/logs to compare request latency, 429 (capacity/rate
  budget) and 5xx/internal GraphQL errors. Investigate sustained errors or
  repeated sampled health failures; expected auth denials are not outages.
  Free-tier sleep and cold-start delay are documented limits, not an SLA.
- See [release runbook](DEPLOYMENT.md#release-runbook-stage-5) for CI gates,
  exact-SHA checks, automatic deploy investigation and recovery.

## Release record

Initial Render inspection on 2026-12-27: service
`srv-dcntd8e8bjmc738h55e0` is Free, linked to the correct repository and
main branch; repository root, no included/ignored build paths, configured
Git credentials, /api/health, auto-deploy On Commit. Last live deployment
`dep-dcokilrtqb8s7384hceg` was API-triggered at stage 4 SHA
`b1775c0a04c203b906f58b239b619e0c35f89f6d`; stage 3 was also API-triggered.
No confirmed missing-webhook/root cause; existing settings and manual
fallback are known. Render supports After CI Checks Pass, which is the
preferred setting for the next release.

Post-merge CI, actual deploy and hosted verification must be recorded
before marking stage 5 complete.

Release tracking: [PR #5](https://github.com/fyrodems/trashbin-manager/pull/5)
contains CI/deployment evidence and the exact released commit once recorded.
Render's setting was changed to After CI Checks Pass with owner approval
and confirmed via the service API (`autoDeployTrigger: checksPass`).
