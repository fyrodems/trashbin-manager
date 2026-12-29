# Stability, verification and release history

## Current baseline

Stages 1–7 are complete for the synthetic **read-only** portfolio scope. The next approved work is [Stage 8 — Interactive Demo & Functional Restoration](STAGE8.md). PR A completed the static functional/security audit; no runtime Stage 8 implementation or permission change has occurred. See the [operation register](WORKFLOWS.md#stage-8a--audited-operation-register) and [write-release blockers](SECURITY.md#stage-8a--security-review-and-write-release-blockers). The current app is not ready for real personal data.

The last verified application release (2026-12-29) is [PR #12](https://github.com/fyrodems/trashbin-manager/pull/12#issuecomment-8180998026), merge SHA `fff40d53effb0f80953e8e9854d29c3e1fd0bacd`. [Main CI](https://github.com/fyrodems/trashbin-manager/actions/runs/52489107466) and [hosted verification](https://github.com/fyrodems/trashbin-manager/actions/runs/52490702935) passed; Render deploy `dep-dcpnn42vcj2c73c7jl50` was live. Hosted checks covered six API roles, guards, cross-role isolation and six representative desktop/mobile browser workflows without mutations or unexpected 5xx. This is a release record, not a guarantee of current uptime.

## Regression contract

- Reproducible lockfile installs, both builds, codegen consistency and the frontend bundle budget.
- Disposable PostgreSQL migration, baseline seed idempotency, enriched fixture integrity and idempotency, independent reader DB privileges, authorization and request budget tests. Run both baseline and enriched profiles before release.
- Six role browser/API flows, deny unrelated community/role resources, fail-closed invalid discovery, failed/partial queries, filters, route history and logout/reload/role switch including held requests.
- Responsive layout at 320–1920 CSS px, keyboard navigation, chart text alternatives and automated axe checks. See [Development](DEVELOPMENT.md) for commands, [Security](SECURITY.md) for controls and [Deployment](DEPLOYMENT.md) for exact-SHA release gates.

## Remaining issues

- Latest measured initial JS ~530 kB and login closure ~535 kB (raw built bytes). Local Lighthouse login mobile 82 / desktop 99 (two runs each); mobile LCP ~4.81 s vs 2.5 s goal. Some dashboard CLS samples >0.1. No field SLA, physical-device or full WCAG certification.
- Latest recorded audit (2026-12-29): client runtime 0, full 3 moderate; server runtime 1 high, full 1 high and 2 moderate. Apollo transitive `@graphql-tools/utils` advisory GHSA-c4qx-w738-7hr3; automatic fix selects an older major and is not a safe forward patch. Keep trusted codegen inputs; re-audit compatible updates, especially before enabling writes.
- Render CI-gated auto-deploy repeatedly missed releases despite being enabled. Exact-SHA manual fallback is documented; root cause remains unconfirmed.
- Legacy mutation ownership, state transitions, card links/rental history and account/PIN handling require audit. Do not loosen permissions to make legacy writes work. Real-data readiness is out of scope.

## Completed milestones and immutable references

Historical working plans and measurements are no longer duplicated in the current docs tree. They remain intact at the Stage 7 release commit; PRs contain the detailed implementation and verification records.

| Milestone | PR | Historical document |
| --- | --- | --- |
| 1 — restore portfolio build | [#1](https://github.com/fyrodems/trashbin-manager/pull/1) | — |
| 2 — stability and security | [#2](https://github.com/fyrodems/trashbin-manager/pull/2) | [Historical stability](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STABILITY.md) |
| 3 — modernize and harden | [#3](https://github.com/fyrodems/trashbin-manager/pull/3) | [Stage 3](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE3.md) |
| 4 — architecture and performance | [#4](https://github.com/fyrodems/trashbin-manager/pull/4) | [Stage 4](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE4.md) |
| 5 — sessions and releases | [#5](https://github.com/fyrodems/trashbin-manager/pull/5) | [Stage 5](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE5.md) |
| 6 — backend integrity | [#6](https://github.com/fyrodems/trashbin-manager/pull/6) | [Stage 6](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE6.md) |
| 6.5 — enriched fixtures | [#7](https://github.com/fyrodems/trashbin-manager/pull/7) | [Stage 6.5](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE6.5.md) |
| 7 — frontend modernization and verification | [#8](https://github.com/fyrodems/trashbin-manager/pull/8), [#9](https://github.com/fyrodems/trashbin-manager/pull/9), [#10](https://github.com/fyrodems/trashbin-manager/pull/10), [#11](https://github.com/fyrodems/trashbin-manager/pull/11), [#12](https://github.com/fyrodems/trashbin-manager/pull/12) | [Stage 7](https://github.com/fyrodems/trashbin-manager/blob/fff40d53effb0f80953e8e9854d29c3e1fd0bacd/docs/STAGE7.md) |

Keep the current architecture, development, deployment, security and workflow guides accurate. Record new implementation decisions in the active plan and release evidence in the corresponding PR.
