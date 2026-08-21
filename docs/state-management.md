# State Management

## Document Information

| Field | Value |
|-------|--------|
| Document Name | State Management |
| Project | Restaurant POS System |
| Version | 1.0 |
| Tech Stack | MERN |
| Frontend | React + TypeScript |
| Last Updated | August 2026 |

---

# Purpose

This document describes how application state is managed throughout the Restaurant POS System.

The goal is to keep the application:

- Fast
- Predictable
- Scalable
- Easy to debug
- Easy to maintain

---

# State Categories

The application contains four types of state.

```
Server State
Client State
UI State
Temporary State
```

---

# State Flow

```
MongoDB
    │
Node.js API
    │
React Query
    │
React Components
    │
User Interaction
```

---

# Recommended Libraries

| Library | Purpose |
|----------|----------|
| TanStack Query | Server State |
| Context API | Authentication |
| React Hook Form | Forms |
| Axios | API Requests |
| Local Storage | Small Persistent Data |

---

# Folder Structure

```
src/

├── context/
│      AuthContext.tsx
│
├── hooks/
│      useAuth.ts
│      useCart.ts
│
├── services/
│      api.ts
│
├── queries/
│      menuQueries.ts
│      orderQueries.ts
│
├── store/
│      (optional future)
│
└── utils/
```

---

# State Breakdown

## Authentication

Stores

- Logged-in user
- JWT Token
- User Role
- Login Status

Example

```
User

Name

Role

Email

Token
```

Provider

```
<AuthProvider>
```

Accessible From

- Dashboard
- POS
- Reports
- Settings

---

# Authentication State

```
{
    user,

    token,

    isAuthenticated,

    loading
}
```

---

# Menu State

Fetched from server.

Managed by

```
TanStack Query
```

Contains

```
Menu Items

Categories

Availability

Price
```

Never stored globally.

Always fetched from backend.

---

# Category State

Server State

```
Coffee

Burger

Pizza

Dessert
```

Cached by React Query.

---

# Cart State

Cart is the most important state.

Contains

```
Items

Quantity

Price

Discount

Tax

Total
```

---

## Cart Example

```
Coffee x2

Burger x1
```

State

```ts
{
    items: [

        {
            menuItemId:"",
            name:"",
            quantity:2,
            price:80,
            subtotal:160
        }

    ],

    subtotal:160,

    discount:0,

    tax:8,

    total:168
}
```

---

# Cart Lifecycle

```
Add Item

↓

Increase Quantity

↓

Decrease Quantity

↓

Remove Item

↓

Clear Cart

↓

Checkout

↓

Reset Cart
```

---

# Customer State

Contains

```
Walk-in Customer

Selected Customer

Phone

Reward Points
```

---

# Dashboard State

Dashboard data is fetched from server.

Contains

```
Today's Revenue

Today's Orders

Pending Orders

Popular Items
```

Cache Time

```
5 minutes
```

---

# Orders State

Fetched using React Query.

Contains

```
Pending

Preparing

Completed

Cancelled
```

---

# Inventory State

Contains

```
Current Stock

Low Stock

Out Of Stock
```

---

# Reports State

Contains

```
Daily

Weekly

Monthly

Yearly
```

Should refresh only when user requests.

---

# Settings State

Contains

```
Restaurant Name

GST

Currency

Printer

Theme
```

Can be cached.

---

# UI State

Examples

```
Sidebar Open

Modal Open

Loading

Snackbar

Confirmation Dialog
```

This state should remain local whenever possible.

---

# Form State

Managed using

```
React Hook Form
```

Examples

```
Login Form

Menu Form

Category Form

Customer Form

Settings Form
```

Validation

```
Zod
```

---

# API State

Managed using

```
TanStack Query
```

Example

```
Loading

Success

Error

Refetching
```

---

# React Query Structure

```
Query Client

↓

Provider

↓

Queries

↓

Mutations
```

---

# Query Keys

```
["menu"]

["categories"]

["orders"]

["customers"]

["inventory"]

["dashboard"]

["reports"]

["settings"]
```

---

# Mutation Flow

```
Create Order

↓

POST API

↓

Success

↓

Invalidate Query

↓

Fetch Latest Orders
```

---

# Cache Strategy

| Data | Cache Time |
|------|------------|
| Menu | 10 Minutes |
| Categories | 30 Minutes |
| Dashboard | 5 Minutes |
| Reports | Manual Refresh |
| Settings | 1 Hour |

---

# Local Storage

Only small data should be stored.

Allowed

```
JWT

Theme

Language

Printer Preference
```

Never Store

```
Passwords

Card Details

Sensitive Customer Data
```

---

# Error State

Each request should handle

```
Loading

Success

Error

Retry
```

Example

```
Loading Menu...

Unable to load menu.

Retry
```

---

# Loading Indicators

Use loading states for

- Login
- Dashboard
- Orders
- Reports
- Inventory
- Menu

---

# Optimistic Updates

Suitable for

- Update Quantity
- Remove Cart Item
- Toggle Item Availability

Avoid for

- Payment
- Order Completion
- Inventory Deduction

---

# Derived State

Never store values that can be calculated.

Example

Do NOT store

```
Grand Total
```

Instead compute from

```
Subtotal

Tax

Discount
```

---

# State Ownership

| State | Owner |
|--------|-------|
| Authentication | Auth Context |
| Cart | POS Component |
| Dashboard | React Query |
| Menu | React Query |
| Categories | React Query |
| Customers | React Query |
| Reports | React Query |
| Settings | React Query |

---

# Performance Guidelines

- Keep state as close as possible to where it is used.
- Avoid unnecessary global state.
- Use memoization for expensive calculations.
- Avoid prop drilling by using Context only where appropriate.
- Invalidate queries after successful mutations.
- Prefer server state over duplicated client state.

---

# Future Enhancements

- Offline cart synchronization
- Multi-terminal real-time updates using Socket.IO
- Background synchronization
- IndexedDB caching for offline mode
- Multi-branch state isolation
- Real-time kitchen order updates

---

# Summary

The Restaurant POS System follows a hybrid state management approach:

- **TanStack Query** for server state and caching.
- **React Context** for authentication and user session.
- **React Hook Form + Zod** for form handling and validation.
- **Component state (`useState`)** for local UI interactions.
- **Local Storage** only for lightweight persistent preferences.

This approach minimizes unnecessary global state, keeps data synchronized with the backend, and provides a scalable architecture for future features.