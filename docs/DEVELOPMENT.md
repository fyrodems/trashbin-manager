# Development guide

This guide is based on the checked-in source and package manifests. Local startup, six role API checks and the six dashboard smoke views were verified against an isolated PostgreSQL instance.

## Prerequisites

- Node.js and npm (the manifests use Node 18-era types; no supported runtime version is explicitly pinned).
- A dedicated PostgreSQL development database.
- Git.

## Install dependencies

```sh
git clone https://github.com/fyrodems/trashbin-manager.git
cd trashbin-manager
npm ci --legacy-peer-deps
npm ci --prefix client --legacy-peer-deps
npm ci --prefix server
```

## Environment configuration

The server validates these variables in [env.ts](../server/env.ts). Create a local server environment file and keep it outside version control.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Prisma PostgreSQL connection string |
| ACCESS_TOKEN_SECRET | Secret for signing access tokens |
| ACCESS_TOKEN_EXPIRES_IN | Access-token lifetime |
| REFRESH_TOKEN_SECRET | Secret for signing refresh tokens |
| REFRESH_TOKEN_EXPIRES_IN | Refresh-token lifetime |

Use separate, strong secrets and a non-production database. Check Prisma's PostgreSQL connection string format and the token helpers when selecting values.

## Database initialization

From the server directory, validate the schema and generate the client:

```sh
cd server
npx prisma validate --schema prisma/postgresql/schema.prisma
npm run db:generate
npx prisma migrate status --schema prisma/postgresql/schema.prisma
```

Review the migration history before running migrations against a disposable development database. The existing npm seed command runs prisma db push followed by the JavaScript seed script. The seed contains destructive operations, including deleteMany, so never run it against production or shared data without review.

## Available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| Root | npm run dev | Runs client and server concurrently |
| Root | npm run prod | Starts the compiled server serving the bundled client |
| Client | npm run dev | Vite development server |
| Client | npm run build | Vite production bundle (typecheck is separate) |
| Client | npm run preview | Preview the built client |
| Client | npm run codegen | Regenerate GraphQL types |
| Server | npm run dev | nodemon and ts-node development command |
| Server | npm run build | TypeScript compilation |
| Server | npm run start | Starts the expected compiled entry point |

## Current demo implementation

The missing Vite, GraphQL client, authentication client and server entry point are restored. Demo builds use the new PostgreSQL schema in `server/prisma/postgresql` and preserve the original SQL Server files as historical references.

Use `npm run db:generate`, `npm run db:deploy`, and `npm run demo:seed` from server, with DEMO_MODE=true and an isolated PostgreSQL database. The old seed script is not used. See [deployment](DEPLOYMENT.md) for the full setup.

The frontend bundle runs via Vite; `npm run typecheck` separately reports known legacy TypeScript errors. The backend build performs TypeScript compilation. The original password-based login is not enabled for public demo.

## Verification checklist

- Install dependencies from the lockfiles.
- Validate the Prisma schema and inspect migration state.
- Check the restored entry points and configuration.
- Build client and server independently.
- Verify login, token renewal, logout and forbidden operations.
- Exercise application approval and rejection, card assignment and waste statistics using disposable data.

See [architecture](ARCHITECTURE.md) for the code map and [workflows](WORKFLOWS.md) for functional scenarios.
