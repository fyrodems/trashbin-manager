# Stage 6.5 — portfolio demo data

This is a separate, additive data milestone between Stage 6 (backend integrity and read boundaries) and Stage 7. It does not open the production/real-data gate or add write features.

## Dataset

The original six public role accounts, IDs, login names and base fixtures stay unchanged. The optional portfolio seed adds only synthetic records in reserved ID ranges to the dedicated PostgreSQL demo database. All email addresses use the reserved `.invalid` domain. Non-public users cannot sign in even with a signed access token; their identifiers are explicitly synthetic and their passwords are random disabled placeholders.

| Dataset | Total (base + portfolio) |
| --- | ---: |
| Communities | 5 |
| Residents (including public resident) | 126 |
| Companies (including public company) | 13 |
| Housing associations (including public association) | 9 |
| Officials (including public official) | 6 |
| All users (including superofficial and admin) | 156 |
| Publicly selectable identities | 6 |
| Shelters | 44 |
| Bins | 220 |
| Cards | 219 |
| Housing association occupant links | 51 |
| User / shelter contracts | 121 / 41 |
| Rates | 810 |
| Card package orders | 27 |
| Applications (cards / address / shelter / personal details) | 43 / 41 / 41 / 42 |
| Waste readings | 4,812 |

Historical readings span approximately 12 months from first seeding, with varied fractions and weights, recent activity, rented cards, fictional names, current contracts and pending/reviewed/rejected/cancelled applications. The first community has 26 residents, 11 shelters and appropriately scoped records for all six public roles; the other communities supply cross-scope fixtures. A resident can see their own records, an official only the authorized community, a company its own shelters, and a housing association its own occupants. All remains read-only. The seed is not a simulation of real people or an ongoing data generator.

## Execution

On an isolated, already migrated and baseline-seeded PostgreSQL demo database, as owner (not runtime reader):

```sh
cd server
DEMO_MODE=true npm run demo:seed
DEMO_MODE=true npm run demo:seed:portfolio
```

The portfolio command executes the checked-in SQL, separated by `-- seed-statement`, in a single transaction. Its guard requires six canonical public identities and permits only explicitly reserved fixture identities. No rows are deleted or overwritten; a rerun preserves existing timestamps and data. A fresh installation uses the current date as the history anchor. The identity guard is not a proof that every row in an arbitrary database is synthetic; confirm the target is exclusively the demo database beforehand.

## Deployment and rollback

1. Pass the original Stage 6 tests on the baseline, then the enriched dataset integrity, idempotency, scope and auth tests, API smoke and browser regression in CI.
2. Deploy the new code **before** adding portfolio rows. It accepts both the original baseline and the expanded identities; Stage 6 startup rejects expanded identities.
3. Verify the exact deployed SHA and all six roles on the baseline. Take a Neon snapshot and verify on an isolated branch before applying the same SQL transaction on the dedicated demo database using the owner credential. Never put that credential on Render.
4. Verify counts, rerun safely if needed, verify six public roles and cross-scope denials on the hosted app with `SMOKE_EXPECT_PORTFOLIO=1 node scripts/smoke-demo.mjs` and inspect the dashboards. Existing reader permissions remain unchanged; no schema migration is required.
5. Rollback after seeding requires a compatible build or a separately authorized restore of the pre-seed snapshot **before** reverting to the Stage 6 startup guard. Do not delete records as an ad hoc rollback.

CI checks exact counts, record fingerprints across reruns, rejection of foreign identities, non-public token denial, card/readings integrity, all official application queues and archive, full role API scopes, read-only database barriers, and browser behavior including useful resident pagination. Existing safety and rate limits are not relaxed.
