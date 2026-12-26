# Development guide

This guide is based on the checked-in source and package manifests. A clean local startup has not been verified.

## Prerequisites

- Node.js and npm (the manifests use Node 18-era types; no supported runtime version is explicitly pinned).
- A dedicated Microsoft SQL Server development database.
- Git.

## Install dependencies

```sh
git clone https://github.com/fyrodems/trashbin-manager.git
cd trashbin-manager
npm ci
npm ci --prefix client
npm ci --prefix server
```

## Environment configuration

The server validates these variables in [env.ts](../server/env.ts). Create a local server environment file and keep it outside version control.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Prisma SQL Server connection string |
| ACCESS_TOKEN_SECRET | Secret for signing access tokens |
| ACCESS_TOKEN_EXPIRES_IN | Access-token lifetime |
| REFRESH_TOKEN_SECRET | Secret for signing refresh tokens |
| REFRESH_TOKEN_EXPIRES_IN | Refresh-token lifetime |

Use separate, strong secrets and a non-production database. Check Prisma's SQL Server connection string format and the token helpers when selecting values.

## Database initialization

From the server directory, validate the schema and generate the client:

```sh
cd server
npx prisma validate
npx prisma generate
npx prisma migrate status
```

Review the migration history before running migrations against a disposable development database. The existing npm seed command runs prisma db push followed by the JavaScript seed script. The seed contains destructive operations, including deleteMany, so never run it against production or shared data without review.

## Available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| Root | npm run dev | Runs client, server and GraphQL code generation concurrently |
| Root | npm run prod | Runs both development scripts; not a production deployment |
| Client | npm run dev | Vite development server |
| Client | npm run build | TypeScript check and Vite bundle |
| Client | npm run preview | Preview the built client |
| Client | npm run codegen | Watch GraphQL code generation |
| Server | npm run dev | nodemon and ts-node development command |
| Server | npm run build | TypeScript compilation |
| Server | npm run start | Starts the expected compiled entry point |

## Known checkout limitations

- The server scripts reference src/api/index.ts, which was not present in the inspected repository tree.
- The client entry point imports ./graphql/client, which was not present in that tree.
- No GraphQL Code Generator configuration was found in the inspected tree.
- The server development command uses Windows-style SET syntax; cross-platform startup needs attention.
- Client code generation disables TLS certificate verification. Restore normal verification before using it with external services.
- The server test script is a failing placeholder.

Resolve these gaps before treating the commands as a working quick start. Do not invent endpoint URLs or deployment credentials to compensate.

## Verification checklist

- Install dependencies from the lockfiles.
- Validate the Prisma schema and inspect migration state.
- Restore missing entry points and configuration.
- Build client and server independently.
- Verify login, token renewal, logout and forbidden operations.
- Exercise application approval and rejection, card assignment and waste statistics using disposable data.

See [architecture](ARCHITECTURE.md) for the code map and [workflows](WORKFLOWS.md) for functional scenarios.
