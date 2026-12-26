# Trashbin Manager

**Municipal waste shelter management platform**

A full-stack web application connecting residents, municipal officials, companies, housing cooperatives and administrators. It brings waste records, access cards, shelter management, contracts and administrative applications into a single system.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-E10098?logo=graphql)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)
![SQL Server](https://img.shields.io/badge/SQL_Server-database-CC2927)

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
    C --> D[(SQL Server)]
```

The client uses React Router, Apollo Client, Ant Design and SCSS. The server organizes GraphQL operations around business domains and uses Prisma for persistence.

## Documentation

| Guide | Description |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Technology stack, code map, request lifecycle and data model |
| [Development](docs/DEVELOPMENT.md) | Dependencies, environment variables, scripts and known startup limitations |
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
npm ci
npm ci --prefix client
npm ci --prefix server
```

Before starting the application, configure the development database and token environment variables, and review the missing startup files identified in the [development guide](docs/DEVELOPMENT.md).

## Project status

The repository contains an existing application implementation and historical functional documentation. A clean build, local startup and live deployment have not been verified. Historical demo credentials are not production credentials; do not reuse them.

