# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── restaurant-queue/   # Restaurant Queue Management React app
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Application: Restaurant Queue Management System

A real-time restaurant queue management system called **TableQ**.

### Pages
- `/` - Public homepage showing table types, queue status, join queue form
- `/admin` - Admin dashboard (password: `admin123`)
- `/display` - TV display mode showing called queue numbers

### Features
- Real-time updates via SSE (Server-Sent Events) at `/api/events`
- Sound notifications via Web Audio API when queues are called
- Color-coded queue status (green/yellow/red)
- Admin can: call next queue, call specific entries, skip, remove
- Toggle table availability
- Queue number generation per table type

### Table Types (seeded)
- Table for 2 (capacity: 2, avg service: 25 min)
- Table for 4 (capacity: 4, avg service: 35 min)
- Table for 6 (capacity: 6, avg service: 45 min)
- VIP Room (capacity: 10, avg service: 60 min)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Database Schema

### `table_types`
- id, name, capacity, avg_service_minutes, is_available, created_at

### `queues`
- id, table_type_id, queue_number, customer_name, party_size, status (waiting|called|seated|skipped|removed), called_at, created_at

## API Endpoints

All under `/api`:
- `GET /healthz`
- `GET /table-types`
- `PATCH /table-types/:id`
- `GET /queues`
- `POST /queues` (join queue)
- `GET /queues/summary`
- `POST /queues/next/:tableTypeId` (call next)
- `POST /queues/:id/call`
- `POST /queues/:id/skip`
- `POST /queues/:id/remove`
- `GET /events` (SSE stream)
