# Trashbin Manager

**Municipal waste shelter management platform**

A full-stack web application connecting residents, municipal officials, companies, housing cooperatives and administrators. It brings waste records, access cards, shelter management, contracts and administrative applications into a single system.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-E10098?logo=graphql)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-demo-4169E1?logo=postgresql&logoColor=white)

## Features

| Area | Capabilities |
| --- | --- |
| Residents | Waste records, access cards, contracts and applications |
| Municipal staff | Application review and municipal user management |
| Organizations | Shelter access, contracts, rates and statistics |
| Housing cooperatives | Occupant management and card lending |
| Administration | Shelter ownership, official accounts and bulk card orders |

## Architecture

```mermaid
flowchart LR
    A[React / TypeScript] -->|GraphQL| B[Apollo Server / Nexus]
    B --> C[Prisma]
    C --> D[(PostgreSQL)]
```

The client uses React Router, Apollo Client, Ant Design and SCSS. The server organizes GraphQL operations around business domains and uses Prisma for persistence.

## Documentation

| Guide | Description |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Technology stack, code map, request lifecycle and data model |
| [Development](docs/DEVELOPMENT.md) | Dependencies, environment variables, scripts and known startup limitations |
| [Stability report](docs/STABILITY.md) | Stage 2 scope, verification, dependency findings and next steps |
| [Security](docs/SECURITY.md) | Demo safeguards and outstanding production requirements |
| [Product workflows](docs/WORKFLOWS.md) | Roles, business scenarios and suggested acceptance checks |
| [English functional documentation](documentationEN.md) | Original application and role descriptions |
| [Polska dokumentacja funkcjonalna](documentationPL.md) | Oryginalny opis aplikacji i ról |

## Repository layout

```text
trashbin-manager/
├── client/      # React application
├── server/      # GraphQL backend and Prisma schema
├── docs/        # Technical documentation
└── package.json # Shared development scripts
```

## Getting started

Install dependencies from the repository root:

```sh
npm ci --legacy-peer-deps
npm ci --prefix client --legacy-peer-deps
npm ci --prefix server
```

Before starting the application, configure the development database and token environment variables, and follow the [development guide](docs/DEVELOPMENT.md).

## Project status

The repository contains an existing application implementation and historical functional documentation. The Vite bundle, backend build, local PostgreSQL demo API smoke tests and all six dashboard entry points in a headless browser have passed. The Render-hosted demo is live; its health endpoint and all six role API smoke tests passed against Neon PostgreSQL. Stage 2 adds a clean frontend typecheck, expanded API and browser regression coverage, dependency updates and stronger demo safety controls. See the [stability report](docs/STABILITY.md) for verification and remaining limitations. This is a synthetic-data portfolio demo, not a fully hardened production system. Historical demo credentials are not production credentials; do not reuse them.


## Portfolio demo

The project now includes a passwordless, read-only demo with six selectable roles and synthetic PostgreSQL data. The [deployment guide](docs/DEPLOYMENT.md) explains the Render Free and Neon Free setup. **[Open the live demo](https://trashbin-manager-demo-elss.onrender.com/)** — choose a role on the login screen, without entering credentials. Free hosting may have a cold start.

Public demo mode is separate from historical production data and does not permit database-changing GraphQL operations.
