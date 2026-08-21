# Coding Standards
**Project:** Restaurant POS System (MERN Monorepo)

Version: 1.0

---

# Purpose

This document defines the coding standards for the Restaurant POS project.

Goals:

- Maintain clean and readable code
- Keep architecture consistent
- Reduce bugs
- Improve maintainability
- Make onboarding easier for new developers
- Ensure scalability

Every contributor should follow these standards.

---

# General Principles

Always write code that is:

- Simple
- Readable
- Reusable
- Testable
- Maintainable
- Secure
- Consistent

Avoid writing clever code that is difficult to understand.

---

# SOLID Principles

Follow SOLID whenever possible.

## S — Single Responsibility

One file should have one responsibility.

✅ Good

```
UserController
```

Handles only user requests.

❌ Bad

```
UserController

- Login
- Send Email
- Generate PDF
- Process Payment
```

---

## O — Open Closed

Code should be open for extension but closed for modification.

Use interfaces and reusable services.

---

## L — Liskov Substitution

Child classes should replace parent classes without breaking functionality.

---

## I — Interface Segregation

Keep interfaces small.

Do not create giant interfaces.

---

## D — Dependency Inversion

Depend on abstractions instead of concrete implementations.

---

# DRY Principle

Don't Repeat Yourself.

Bad

```ts
const tax = subtotal * 0.05;

...

const tax = subtotal * 0.05;
```

Good

```ts
calculateTax(subtotal);
```

---

# KISS Principle

Keep It Simple.

Avoid unnecessary complexity.

Bad

```ts
Nested loops
Huge if-else
Complex functions
```

Good

```ts
Small helper functions
```

---

# File Size

Recommended maximum sizes.

| File Type | Max Lines |
|------------|-----------|
| Component | 250 |
| Controller | 200 |
| Service | 300 |
| Model | 200 |
| Route | 150 |
| Utility | 200 |

Split large files.

---

# Function Size

Ideal

```
10–30 lines
```

Maximum

```
60 lines
```

---

# Naming Convention

Use meaningful names.

Good

```ts
calculateOrderTotal()
```

Bad

```ts
calc()
```

---

# Variable Naming

Use camelCase.

Good

```ts
customerName

menuItem

totalAmount

paymentMethod
```

Bad

```ts
cn

abc

temp

data1
```

---

# Constants

Use UPPER_SNAKE_CASE.

```ts
MAX_CART_ITEMS

GST_PERCENTAGE

DEFAULT_LANGUAGE
```

---

# Boolean Variables

Use prefixes.

```ts
isActive

hasPermission

canEdit

isPaid
```

---

# Component Naming

React Components use PascalCase.

```
OrderCard

DashboardLayout

ProductTable

PaymentModal
```

---

# Folder Naming

Use lowercase.

```
components

hooks

services

routes

controllers
```

---

# File Naming

Use kebab-case.

```
order-table.tsx

payment-modal.tsx

menu-service.ts
```

Avoid:

```
OrderTable.tsx

Order_table.tsx
```

---

# Import Order

Always use this order.

```ts
// Node modules

// Third-party libraries

// Internal aliases

// Components

// Hooks

// Utilities

// Types

// Styles
```

Example

```ts
import express from "express";

import mongoose from "mongoose";

import { Router } from "express";

import OrderController from "../controllers/order.controller";
```

---

# Export Style

Prefer named exports.

Good

```ts
export const calculateTax = () => {};
```

Avoid

```ts
export default
```

Unless required.

---

# Comments

Write comments only when necessary.

Good

```ts
// Apply discount before GST
```

Bad

```ts
// Increase i
i++;
```

Code should explain itself.

---

# Formatting

Use Prettier.

Rules

- Semicolon enabled
- Double quotes
- Trailing commas
- 2 spaces indentation
- 100 character line width

---

# Linting

Use ESLint.

Never ignore lint errors unless justified.

Avoid

```ts
// eslint-disable-next-line
```

---

# TypeScript Rules

Never use

```ts
any
```

Use

```ts
unknown

interfaces

types

generics
```

Always define return types.

Good

```ts
function calculateTotal(): number
```

---

# Error Handling

Never ignore errors.

Bad

```ts
catch {}
```

Good

```ts
catch (error) {
    logger.error(error);
}
```

---

# Async Code

Always use

```
async / await
```

Avoid

```
.then()

.catch()
```

unless necessary.

---

# API Response Format

Always return

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {}
}
```

Error

```json
{
  "success": false,
  "message": "Invalid request",
  "errors": []
}
```

---

# HTTP Status Codes

Use proper status codes.

```
200 OK

201 Created

204 No Content

400 Bad Request

401 Unauthorized

403 Forbidden

404 Not Found

409 Conflict

422 Validation Error

500 Internal Server Error
```

---

# Logging

Never use

```ts
console.log()
```

Use

```
Winston

Pino
```

Levels

```
info

warn

error

debug
```

---

# Environment Variables

Never hardcode

```
Database URL

JWT Secret

API Keys

Passwords

Email Credentials
```

Use

```
.env
```

---

# Validation

Validate both

- Client
- Server

Never trust frontend validation alone.

---

# Authentication

Passwords

```
bcrypt
```

Authentication

```
JWT Access Token

Refresh Token
```

Never store plain passwords.

---

# Authorization

Always verify

```
Role

Permission

Ownership
```

Never trust frontend permissions.

---

# Database Rules

Collections

Use plural names.

```
users

orders

payments

categories
```

Primary key

```
_id
```

Use timestamps.

```ts
timestamps: true
```

---

# MongoDB Schema

Always validate

- Required fields
- Enum values
- Default values
- Unique constraints

---

# API Design

RESTful naming.

Good

```
GET /orders

POST /orders

PUT /orders/:id

DELETE /orders/:id
```

Bad

```
GET /getOrders

POST /createOrder
```

---

# React Guidelines

Components should:

- Be reusable
- Accept props
- Avoid duplicated logic
- Keep UI separate from business logic

Move complex logic into custom hooks.

---

# State Management

Use:

- Local state → UI only
- Context → App-wide settings
- TanStack Query → Server state

Avoid prop drilling.

---

# Styling

Use Tailwind CSS.

Avoid inline styles unless dynamic.

Good

```tsx
className="flex items-center gap-2"
```

---

# Security

Always:

- Sanitize input
- Validate input
- Escape user content
- Hash passwords
- Verify JWT
- Rate limit APIs
- Enable Helmet
- Enable CORS properly

Never expose stack traces in production.

---

# Git Commit Convention

Use Conventional Commits.

Examples

```
feat: add order management

fix: resolve payment calculation

refactor: split dashboard components

docs: update API documentation

test: add order service tests

chore: update dependencies
```

---

# Pull Request Checklist

Before creating a PR:

- Code builds successfully
- No TypeScript errors
- No ESLint errors
- No console.log
- Tests pass
- Documentation updated
- Code reviewed
- Screenshots attached (UI changes)

---

# Performance Guidelines

- Lazy load pages
- Optimize database queries
- Paginate large datasets
- Avoid unnecessary re-renders
- Memoize expensive calculations
- Compress API responses when appropriate

---

# Accessibility

Follow WCAG basics.

- Use semantic HTML
- Add labels to form controls
- Keyboard navigation
- Visible focus states
- Sufficient color contrast
- Meaningful button text

---

# Code Review Checklist

Reviewers should verify:

- Correctness
- Readability
- Naming
- Reusability
- Security
- Performance
- Error handling
- Validation
- API consistency
- UI consistency

---

# Definition of Done

A task is complete when:

- Requirements implemented
- Code reviewed
- Lint passes
- TypeScript passes
- Tests pass (if applicable)
- Documentation updated
- No known bugs introduced
- Ready for production

---

# Summary

Following these coding standards ensures that the Restaurant POS codebase remains:

- Clean
- Consistent
- Scalable
- Secure
- Easy to maintain
- Easy to extend
- Production-ready