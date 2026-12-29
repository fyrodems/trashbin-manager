# Trashbin Manager

A full-stack municipal waste shelter management portfolio project with six role-specific dashboards, waste statistics, access cards, contracts and administrative applications.

**[Try the live demo](https://trashbin-manager-demo-elss.onrender.com/)** · [Source and architecture](docs/ARCHITECTURE.md) · [Verification and release](docs/STABILITY.md)

Choose a role without entering credentials. All public demo data is synthetic, and business operations that change data are disabled. The free hosting plan may take a moment to wake up.

## Product preview

![Trashbin Manager landing page, actual synthetic demo](docs/screenshots/landing.jpg)

| Resident | Municipal official |
| --- | --- |
| ![Resident dashboard](docs/screenshots/resident.jpg) | ![Official dashboard](docs/screenshots/official.jpg) |
| Waste reports, cards, contracts, applications | Application queues, residents and shelters |
| **Superofficial** | **Company** |
| ![Superofficial dashboard](docs/screenshots/superofficial.jpg) | ![Company dashboard](docs/screenshots/company.jpg) |
| Scoped official accounts and municipal workflows | Organization resources, bins, contracts and rates |
| **Housing cooperative** | **Administrator** |
| ![Association dashboard](docs/screenshots/association.jpg) | ![Admin dashboard](docs/screenshots/admin.jpg) |
| Occupants, assigned access cards and statistics | Card orders, shelters, owners and officials |

[Role chooser](docs/screenshots/role-chooser.jpg) · [Mobile resident dashboard (390 CSS px)](docs/screenshots/resident-mobile.jpg). Screenshots from the actual application running against isolated enriched fictional fixtures, not mockups; online seed dates and values can differ.

## Architecture

```mermaid
flowchart LR
    B[Browser: React 18 / TypeScript] -->|same-origin GraphQL + cookies| R[Render: Express 4 / Apollo Server 5]
    R --> N[Nexus schema and scoped resolvers]
    N --> P[Prisma 5 / read-only runtime]
    P --> D[(Neon PostgreSQL synthetic data)]
    CI[GitHub Actions: build and regression] --> R
```

React Router 7, Vite 7, Apollo Client 3, Ant Design 5, Chart.js 4 and Sass power the client. The public guest experience does not load the authenticated shell. GraphQL Code Generator provides typed operations; isolated PostgreSQL reader grants independently block database writes in the hosted demo.

## Engineering highlights

- Six role-scoped dashboards and independent browser sessions; session changes replace the document to discard prior-role Apollo state.
- Shared design tokens, responsive navigation and accessible charts with textual alternatives; automated checks at 320–1920 CSS px.
- Initial static JavaScript reduced from 774 kB (PR C) to approximately 530 kB (PR E), and direct demo login closure from 981 kB (PR D) to approximately 535 kB (PR E). These are raw built bytes, not a promise of field load times.
- CI enforces bundle budgets, schema/codegen consistency, database integrity, permission barriers, and representative six-role browser/API workflows on baseline and enriched synthetic fixtures.

## Getting started

```sh
npm ci --legacy-peer-deps
npm ci --prefix client --legacy-peer-deps
npm ci --prefix server
```

Follow [Development](docs/DEVELOPMENT.md) to create and seed a **disposable** PostgreSQL database, set the runtime reader credentials, build both applications and execute the tests. Never use a real municipal database.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — stack, code map and request lifecycle
- [Development](docs/DEVELOPMENT.md) — reproducible build and local tests
- [Deployment](docs/DEPLOYMENT.md) — Render/Neon and exact-commit release runbook
- [Stability](docs/STABILITY.md) and [Security](docs/SECURITY.md) — evidence and residual risks
- [Workflows](docs/WORKFLOWS.md) — current read-only demo vs historical write scenarios
- [Stage 8](docs/STAGE8.md) — approved plan for isolated writable sandboxes and functional restoration; not yet implemented
- Original functional documentation: [English](documentationEN.md) · [Polish](documentationPL.md)

This is a portfolio demonstration, not production-ready or certified for real personal data. No production authorization or write-workflow certification is claimed; Stage 8 plans an interactive synthetic sandbox, not real-data production use.
