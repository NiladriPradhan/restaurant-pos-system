# Restaurant POS System

Production-ready MERN monorepo for restaurant point-of-sale operations.

## Architecture

```text
restaurant-pos/
├── apps/
│   ├── client/     # React + TypeScript + Vite
│   └── server/     # Node + Express + TypeScript + Mongoose
├── packages/
│   ├── ui/         # Shared UI components
│   ├── types/      # Shared TypeScript types
│   ├── constants/  # Shared constants
│   ├── utils/      # Shared utilities
│   ├── validation/ # Shared Zod schemas
│   └── eslint-config/
├── docs/
├── scripts/
└── .github/
```

## Requirements

- Node.js 20+ (22 LTS recommended)
- pnpm 9+
- MongoDB 8

## Getting Started

```bash
pnpm install
cp apps/client/.env.example apps/client/.env
cp apps/server/.env.example apps/server/.env
pnpm dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start client and server |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Lint all workspaces |
| `pnpm typecheck` | Type-check all workspaces |
| `pnpm format` | Format with Prettier |

## Documentation

See [`docs/`](./docs) for architecture, API design, database schema, and feature specs.
"# restaurant-pos-system" 
