# Folder Structure

## Overview

This document defines the folder structure for the Restaurant POS application.

The project follows a **Monorepo Architecture** where both the frontend and backend live inside the same repository. Shared code is placed in reusable packages.

---

# Root Directory

```
restaurant-pos/
│
├── apps/
├── packages/
├── docs/
├── scripts/
├── .github/
├── .vscode/
│
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── README.md
└── LICENSE
```

---

# apps/

Contains runnable applications.

```
apps/
│
├── client/
└── server/
```

---

# Client (React)

```
client/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │
│   ├── layouts/
│   │
│   ├── pages/
│   │
│   ├── features/
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │
│   ├── api/
│   │
│   ├── context/
│   │
│   ├── routes/
│   │
│   ├── types/
│   │
│   ├── utils/
│   │
│   ├── constants/
│   │
│   ├── styles/
│   │
│   ├── config/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── .env
```

---

# Server (Node + Express)

```
server/
│
├── src/
│   │
│   ├── config/
│   │
│   ├── controllers/
│   │
│   ├── routes/
│   │
│   ├── middlewares/
│   │
│   ├── models/
│   │
│   ├── services/
│   │
│   ├── repositories/
│   │
│   ├── validators/
│   │
│   ├── utils/
│   │
│   ├── constants/
│   │
│   ├── helpers/
│   │
│   ├── sockets/
│   │
│   ├── jobs/
│   │
│   ├── database/
│   │
│   ├── seed/
│   │
│   ├── app.ts
│   └── server.ts
│
├── uploads/
│
├── package.json
│
├── tsconfig.json
│
└── .env
```

---

# Packages

Reusable code shared by multiple applications.

```
packages/
│
├── ui/
│
├── types/
│
├── utils/
│
├── constants/
│
├── validation/
│
└── eslint-config/
```

---

# Documentation

```
docs/
│
├── README.md
├── folder-structure.md
├── project-overview.md
├── database-design.md
├── api-design.md
├── authentication.md
├── billing-system.md
└── deployment.md
```

---

# Scripts

```
scripts/
│
├── setup.js
├── seed.js
├── backup.js
└── reset-db.js
```

---

# GitHub

```
.github/
│
└── workflows/
    │
    ├── client.yml
    ├── server.yml
    └── deploy.yml
```

---

# VS Code

```
.vscode/
│
├── extensions.json
├── launch.json
└── settings.json
```

---

# Frontend Folder Explanation

## app/

Application initialization.

Examples:

- React Providers
- Query Client
- Theme Provider

---

## assets/

Contains static resources.

```
assets/

images/

icons/

fonts/

logos/
```

---

## components/

Reusable UI components.

Examples:

```
Button

Input

Modal

Table

Card

Loader

Dialog

Badge

Pagination
```

---

## layouts/

Application layouts.

```
Dashboard Layout

Auth Layout

POS Layout
```

---

## pages/

Route-level pages.

```
Login

Dashboard

POS

Orders

Customers

Reports

Settings
```

---

## features/

Business modules.

```
auth/

orders/

menu/

billing/

inventory/

reports/
```

---

## hooks/

Custom React hooks.

```
useAuth()

useCart()

useDebounce()

usePagination()
```

---

## services/

Business logic.

```
OrderService

MenuService

PaymentService
```

---

## api/

HTTP client.

```
axios.ts

auth.api.ts

order.api.ts

menu.api.ts
```

---

## context/

React Context.

```
Auth Context

Theme Context

Cart Context
```

---

## routes/

Routing configuration.

```
Protected Route

Public Route

Route Config
```

---

## utils/

Utility functions.

```
Currency Formatter

Date Formatter

Tax Calculator

Receipt Generator
```

---

# Backend Folder Explanation

## config/

Configuration files.

```
Database

JWT

Cloudinary

Mail

Logger
```

---

## controllers/

Receive requests and return responses.

Example:

```
OrderController

MenuController

UserController
```

---

## routes/

API routes.

```
auth.routes.ts

order.routes.ts

menu.routes.ts

report.routes.ts
```

---

## middlewares/

```
Authentication

Authorization

Validation

Error Handler

Logger
```

---

## models/

MongoDB models.

```
User

Order

Menu

Category

Customer

Payment
```

---

## services/

Business logic.

```
Billing Service

Inventory Service

Payment Service
```

---

## repositories/

Database operations.

```
Order Repository

User Repository

Menu Repository
```

---

## validators/

Request validation.

```
Login Validation

Create Order Validation

Payment Validation
```

---

## sockets/

Socket.IO implementation.

```
Kitchen Updates

Live Orders

Notifications
```

---

## jobs/

Background jobs.

```
Daily Report

Backup Database

Inventory Sync
```

---

## database/

Database connection.

```
Mongo Connection

Indexes

Transactions
```

---

## seed/

Database seed scripts.

```
Admin User

Demo Menu

Categories

Permissions
```

---

# Environment Files

Client

```
apps/client/.env
```

Server

```
apps/server/.env
```

Example

```
MONGO_URI=

JWT_SECRET=

PORT=5000

CLIENT_URL=http://localhost:5173
```

---

# Naming Convention

Folders

```
lowercase
```

Example

```
components

controllers

services
```

Files

```
camelCase.ts

orderController.ts

menuService.ts
```

React Components

```
PascalCase.tsx

OrderCard.tsx

PaymentModal.tsx
```

---

# Advantages

- Clean architecture
- Easy to scale
- Easy to test
- Feature-based organization
- Shared packages reduce code duplication
- Suitable for small and enterprise projects
- Supports CI/CD pipelines
- Easy onboarding for new developers

---

# Summary

The Restaurant POS project uses a **Monorepo Architecture** with:

- `apps/client` for the React frontend
- `apps/server` for the Express backend
- `packages/` for shared code
- `docs/` for project documentation
- `scripts/` for automation
- `.github/` for CI/CD workflows

This structure keeps the codebase modular, maintainable, and ready for future expansion, including features like Kitchen Display Systems (KDS), multi-branch support, online ordering, and inventory management.