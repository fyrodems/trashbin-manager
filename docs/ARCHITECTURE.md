# System architecture

Trashbin Manager is a full-stack web application for managing municipal waste shelters, access cards, waste records and administrative workflows.

## System overview

```mermaid
flowchart LR
    U[Residents and organizations] --> C[React client]
    O[Municipal staff and administrators] --> C
    C -->|GraphQL and session cookies| A[Apollo Server / Express integration]
    A --> N[Nexus schema and authorization]
    N --> R[Domain queries and mutations]
    R --> P[Prisma Client]
    P --> D[(PostgreSQL demo DB)]
```

The same-origin topology is deployed as one Render web service and a dedicated Neon synthetic database; exact release evidence is tracked in [Stability](STABILITY.md).

## Technology stack

| Layer | Technologies |
| --- | --- |
| UI | React 18, TypeScript, Ant Design, SCSS |
| Navigation | React Router 7 |
| Data access | Apollo Client 3, GraphQL 16 |
| Forms and charts | React Final Form, Chart.js |
| Backend | Node.js, TypeScript, Express, Apollo Server 5, Nexus |
| Persistence | Prisma 5, PostgreSQL (demo); original SQL Server schema retained |
| Authentication | JWT, cookies, bcrypt |
| Tooling | Vite 7, GraphQL Code Generator 8 / client preset 7, nodemon |

## Code map

| Location | Responsibility |
| --- | --- |
| `client/src/main.tsx` | React entry point and provider composition |
| `client/src/auth/` | Client authentication state |
| `client/src/routes/` | Application navigation |
| `client/src/components/domains/` | Role-specific and shared UI |
| `server/src/api/schema.ts` | GraphQL schema construction and authorization plugin |
| `server/src/api/context.ts` | Request context, authenticated user and Prisma |
| `server/src/graphql/routes/` | Domain queries and mutations |
| `server/src/auth/` | Token and session handling |
| `server/prisma/` | Data model, migration history and seed data |

## Request lifecycle

1. React renders the relevant role-specific view.
2. Apollo Client requests typed GraphQL reads; public-demo business mutations are disabled in UI and independently refused by the server and database reader.
3. The server context reads the access-token cookie and resolves the user when present.
4. Nexus field authorization can reject unauthorized requests with a FORBIDDEN GraphQL error.
5. The domain resolver performs business operations through Prisma.
6. The GraphQL response is returned to the client.

Authorization must be enforced on the server for each sensitive operation. A hidden UI control is not a security boundary.

## Data model

The demo model is [PostgreSQL schema](../server/prisma/postgresql/schema.prisma); the original [SQL Server schema](../server/prisma/schema.prisma) is retained.

- Identity: Users, Session, Users_Address, Users_Cards.
- Geography: Voivodeship, Municipality, Community.
- Waste infrastructure: Dumpster, Dumpster_Bin, Dumpster_Owners, Garbage.
- Commercial relationships: Dumpster_Contract, Users_Contract, Rate.
- Workflows: Cards_Applications, Address_Applications, Dumpsters_Applications, PersonalData_Applications, CardsBulk_Order.
- Housing relationships: HousingAssociation_Occupant.
- Reference data: Type, Status.

These are conceptual groups, not a substitute for the schema's actual foreign keys and cardinalities.

## Further reading

- [Development guide](DEVELOPMENT.md)
- [Product workflows](WORKFLOWS.md)
- [English functional documentation](../documentationEN.md)

## Frontend quality boundary

- Lazy guest login shell and role route chunks; the historical local credential form and authenticated Ant Design shell are not in the demo chooser’s static closure. Demo discovery must succeed before a role or local form appears.
- Apollo owns server data; route-local selection and filters remain React state. Session replacement discards stale observers and cache. Query state distinguishes pending, failed, empty and successful reads.
- Shared design tokens from `client/src/styles/designTokens.json`, typed route metadata, chart data tables, accessible read-only notice and a responsive shell.
- Build artifact budgets follow Vite manifest static imports; actual timings vary by device, network and Free-tier wake-up.

## Planned evolution

[Stage 8](STAGE8.md) introduces a bounded pool of isolated writable demo workspaces while preserving the existing read-only master, stack and role-scoped API. This is a target architecture, not current behavior.

## Stage 8B prototype topology (local/CI only)

The master reader is unchanged. Each of two preprovisioned independent PostgreSQL databases has its own runtime, control and reset login, its own immutable fixture schema and a lease control row. This avoids a distributed cross-DB lock for reset. The server chooses a slot from an opaque hashed session cookie and uses an explicit request transaction after checking the role JWT and generation. Slot runtime and control/reset credentials are separate; reset uses the same slot's row fence and fixed owner-created function. Local-only start/reset/release/status endpoints are mounted only under the explicit prototype flag. No public write capability is issued. See [Stage 8](STAGE8.md#pr-b--implementation-and-evidence-2026-12-30) for measured proof and pending hosted gates.
