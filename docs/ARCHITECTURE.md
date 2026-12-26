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

The diagram represents the intended application layers visible in the repository, not a verified running deployment.

## Technology stack

| Layer | Technologies |
| --- | --- |
| UI | React 18, TypeScript, Ant Design, SCSS |
| Navigation | React Router 6 |
| Data access | Apollo Client, GraphQL |
| Forms and charts | React Final Form, Chart.js |
| Backend | Node.js, TypeScript, Express, Apollo Server 4, Nexus |
| Persistence | Prisma 5, PostgreSQL (demo); original SQL Server schema retained |
| Authentication | JWT, cookies, bcrypt |
| Tooling | Vite, GraphQL Code Generator, nodemon |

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
2. Apollo Client requests GraphQL data or submits a mutation.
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
