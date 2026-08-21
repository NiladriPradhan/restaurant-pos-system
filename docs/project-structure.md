# Project Structure

## Overview

The Restaurant POS (Point of Sale) application follows a **Monorepo Architecture** using the **MERN Stack**. The project is divided into multiple applications and shared packages to improve maintainability, scalability, and code reuse.

---

# Project Goals

* Clean architecture
* Easy maintenance
* Reusable code
* Scalable for future features
* Suitable for single and multiple restaurant branches
* AI-friendly folder structure
* Enterprise-level organization

---

# Root Directory Structure

```text
restaurant-pos/

├── apps/
├── packages/
├── docs/
├── scripts/
├── .github/
├── .vscode/

├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── README.md
├── .gitignore
├── .editorconfig
├── .prettierrc
├── .eslintrc.cjs
├── LICENSE
```

---

# Folder Explanation

## apps/

Contains all runnable applications.

```text
apps/

├── client/
└── server/
```

---

## client/

React frontend application.

```text
client/

├── public/
├── src/

├── package.json
├── vite.config.ts
├── tsconfig.json
└── index.html
```

---

## client/src/

```text
src/

├── app/
├── assets/
├── components/
├── config/
├── constants/
├── contexts/
├── features/
├── hooks/
├── layouts/
├── lib/
├── pages/
├── routes/
├── services/
├── store/
├── styles/
├── types/
├── utils/

├── App.tsx
└── main.tsx
```

---

# app/

Application configuration.

```text
app/

├── providers.tsx
├── query-client.ts
└── app-config.ts
```

Responsibilities:

* React Query Provider
* Theme Provider
* Router Provider
* Global Providers

---

# assets/

Stores static resources.

```text
assets/

├── images/
├── icons/
├── logos/
├── fonts/
└── sounds/
```

---

# components/

Reusable UI components.

```text
components/

├── ui/
├── forms/
├── dialogs/
├── layout/
├── tables/
├── cards/
├── buttons/
├── inputs/
├── modals/
└── common/
```

Examples

* Button
* Input
* Modal
* Table
* Pagination
* Badge
* Loader

---

# config/

Application configuration.

```text
config/

├── api.ts
├── routes.ts
├── env.ts
└── theme.ts
```

---

# constants/

Static values.

```text
constants/

├── roles.ts
├── order-status.ts
├── payment-method.ts
├── tax.ts
└── colors.ts
```

---

# contexts/

React Context.

```text
contexts/

├── AuthContext.tsx
├── ThemeContext.tsx
└── CartContext.tsx
```

---

# features/

Business modules.

```text
features/

├── auth/
├── dashboard/
├── categories/
├── menu/
├── orders/
├── customers/
├── cart/
├── payments/
├── inventory/
├── reports/
├── settings/
└── users/
```

Each feature contains:

```text
feature/

├── api/
├── components/
├── hooks/
├── pages/
├── schemas/
├── types/
└── utils/
```

---

# hooks/

Reusable custom hooks.

```text
hooks/

├── useAuth.ts
├── useDebounce.ts
├── usePagination.ts
├── useModal.ts
└── usePrint.ts
```

---

# layouts/

```text
layouts/

├── DashboardLayout.tsx
├── AuthLayout.tsx
└── POSLayout.tsx
```

---

# lib/

Third-party configurations.

```text
lib/

├── axios.ts
├── query.ts
└── socket.ts
```

---

# pages/

Top-level route pages.

```text
pages/

├── Login/
├── Dashboard/
├── POS/
├── Orders/
├── Reports/
├── Inventory/
└── Settings/
```

---

# routes/

```text
routes/

├── index.tsx
├── protected.tsx
└── public.tsx
```

---

# services/

Business services.

```text
services/

├── printer.service.ts
├── payment.service.ts
└── report.service.ts
```

---

# store/

Global state.

```text
store/

├── index.ts
├── auth.store.ts
├── cart.store.ts
└── settings.store.ts
```

---

# styles/

```text
styles/

├── globals.css
├── variables.css
└── utilities.css
```

---

# types/

```text
types/

├── api.ts
├── order.ts
├── customer.ts
├── menu.ts
└── user.ts
```

---

# utils/

```text
utils/

├── currency.ts
├── formatter.ts
├── validator.ts
├── calculator.ts
└── printer.ts
```

---

# server/

Backend Express application.

```text
server/

├── src/
├── package.json
├── tsconfig.json
└── .env
```

---

# server/src/

```text
src/

├── config/
├── controllers/
├── middlewares/
├── models/
├── modules/
├── repositories/
├── routes/
├── services/
├── validators/
├── utils/
├── sockets/
├── jobs/

├── app.ts
└── server.ts
```

---

# Backend Module Structure

```text
module/

├── controller.ts
├── service.ts
├── repository.ts
├── routes.ts
├── validator.ts
├── schema.ts
└── types.ts
```

---

# packages/

Shared code used by both frontend and backend.

```text
packages/

├── ui/
├── types/
├── constants/
└── utils/
```

---

## ui/

Reusable UI library.

```text
ui/

├── Button
├── Card
├── Modal
├── Table
└── Badge
```

---

## types/

Shared TypeScript interfaces.

```text
types/

├── user.ts
├── order.ts
├── menu.ts
└── payment.ts
```

---

## constants/

Shared constants.

```text
constants/

├── roles.ts
├── tax.ts
├── permissions.ts
└── status.ts
```

---

## utils/

Common utility functions.

```text
utils/

├── currency.ts
├── formatter.ts
├── calculator.ts
└── validators.ts
```

---

# docs/

Project documentation.

```text
docs/

├── project-structure.md
├── api-design.md
├── database-design.md
├── authentication.md
├── deployment.md
└── roadmap.md
```

---

# scripts/

Automation scripts.

```text
scripts/

├── seed.ts
├── backup.ts
├── reset-db.ts
└── generate-types.ts
```

---

# .github/

GitHub workflows.

```text
.github/

└── workflows/

    ├── ci.yml
    └── release.yml
```

---

# Environment Files

```text
apps/client/.env

VITE_API_URL=
VITE_APP_NAME=
```

```text
apps/server/.env

PORT=
MONGO_URI=
JWT_SECRET=
JWT_REFRESH_SECRET=
CLIENT_URL=
```

---

# Architecture Principles

* Feature-first folder organization.
* Shared packages for reusable code.
* Separation of UI, business logic, and data access.
* Repositories isolate database operations.
* Services contain business logic.
* Controllers handle HTTP requests.
* Validation occurs before business logic.
* Utilities remain framework-independent.

---

# Benefits

* Easy to scale as the application grows.
* Clean separation of responsibilities.
* Simplifies onboarding for new developers.
* Encourages reusable code and consistent patterns.
* Supports future additions such as multi-branch restaurants, Kitchen Display Systems (KDS), online ordering, and analytics with minimal restructuring.
