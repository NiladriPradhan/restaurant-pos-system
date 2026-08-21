# Contribution Guide

## Restaurant POS System

Thank you for your interest in contributing to the Restaurant POS System. This document explains the development workflow, coding standards, branch strategy, and contribution guidelines for this project.

---

# 1. Introduction

The Restaurant POS System is a MERN-based application designed to manage restaurant operations including:

* Customer orders
* Billing
* Receipt printing
* Menu management
* Inventory tracking
* Employee roles
* Sales reports

The project follows a structured development approach to keep the codebase clean, scalable, and easy to maintain.

---

# 2. Before Contributing

Before starting development, contributors should understand:

* Project architecture
* Technology stack
* Database design
* API structure
* Coding standards
* Git workflow

Read these documents first:

```
docs/
│
├── project-overview.md
├── system-workflow.md
├── tech-stack.md
├── database-design.md
└── api-design.md
```

---

# 3. Development Environment Setup

## Requirements

Install the following:

* Node.js
* npm
* MongoDB
* Git
* Code Editor (VS Code recommended)

Check versions:

```bash
node -v

npm -v

git --version
```

---

# 4. Clone Repository

Clone the project:

```bash
git clone <repository-url>
```

Move into project:

```bash
cd restaurant-pos
```

Install dependencies:

```bash
npm install
```

---

# 5. Project Structure

The project follows a monorepo structure:

```
restaurant-pos

│
├── apps
│
│   ├── client
│   │
│   └── server
│
├── packages
│
├── docs
│
└── README.md
```

---

# 6. Git Branch Strategy

We use feature-based branching.

## Main Branch

```
main
```

Purpose:

* Production-ready code
* Stable releases

---

## Development Branch

```
develop
```

Purpose:

* Testing new features
* Integration branch

---

## Feature Branches

Create a branch for each feature:

Format:

```
feature/<feature-name>
```

Examples:

```
feature/order-management

feature/payment-system

feature/receipt-printing
```

---

## Bug Fix Branches

Format:

```
bugfix/<issue-name>
```

Examples:

```
bugfix/login-error

bugfix/order-calculation
```

---

# 7. Commit Guidelines

Write meaningful commit messages.

## Good Examples

```
Add order creation API

Fix cart quantity update issue

Implement receipt printing

Update menu validation
```

---

## Bad Examples

```
update

changes

final

test
```

---

# 8. Commit Format

Use:

```
<type>: <description>
```

Examples:

```
feat: add customer management module

fix: resolve invoice calculation bug

docs: update API documentation

refactor: improve order service
```

---

# 9. Commit Types

| Type     | Purpose          |
| -------- | ---------------- |
| feat     | New feature      |
| fix      | Bug fix          |
| docs     | Documentation    |
| style    | Formatting       |
| refactor | Code improvement |
| test     | Testing          |
| chore    | Maintenance      |

---

# 10. Coding Guidelines

## JavaScript / TypeScript

Follow:

* Clean code principles
* Meaningful variable names
* Avoid duplicate code
* Write reusable functions

Example:

Good:

```javascript
const calculateTotalPrice = () => {

}
```

Bad:

```javascript
const x = () => {

}
```

---

# 11. React Guidelines

## Components

Use functional components:

```tsx
function OrderCard(){

 return (
   <div>
      Order
   </div>
 )

}

export default OrderCard;
```

---

## Component Naming

Use PascalCase:

```
OrderCard.tsx

MenuItem.tsx

ReceiptModal.tsx
```

---

## Folder Structure

Example:

```
components/

 ├── Button/

 ├── Modal/

 └── OrderCard/
```

---

# 12. Backend Guidelines

Follow MVC architecture.

Example:

```
server/

src/

├── controllers

├── routes

├── models

├── services

├── middleware

└── utils
```

---

## Controller Rules

Controllers should:

* Handle requests
* Validate input
* Call services
* Return responses

Business logic should stay inside services.

---

# 13. Database Guidelines

When creating MongoDB models:

Include:

* Required fields
* Validation
* Indexes
* Timestamps

Example:

```javascript
{
 name:{
   type:String,
   required:true
 },

 price:{
   type:Number,
   required:true
 },

 createdAt:true,
 updatedAt:true
}
```

---

# 14. API Guidelines

Every API response should follow a common format.

Success:

```json
{
 "success":true,
 "message":"Order created successfully",
 "data":{}
}
```

Error:

```json
{
 "success":false,
 "message":"Invalid order data"
}
```

---

# 15. Testing Requirements

Before creating a pull request:

Check:

* Application runs successfully
* No console errors
* API works correctly
* UI works correctly
* Database operations work

---

# 16. Pull Request Guidelines

Before creating a PR:

1. Update your branch

```bash
git pull origin develop
```

2. Run tests

3. Check formatting

4. Push changes

```bash
git push origin feature/name
```

---

# 17. Pull Request Template

Include:

## Title

Example:

```
Add payment management module
```

---

## Description

Explain:

* What was implemented
* Why it was needed
* Screenshots if UI changes exist

---

## Checklist

```
[ ] Code tested

[ ] Documentation updated

[ ] No breaking changes

[ ] Proper commit messages used
```

---

# 18. Code Review Rules

Reviewers check:

* Code quality
* Security
* Performance
* Maintainability
* Error handling
* Documentation

---

# 19. Security Guidelines

Never commit:

```
.env

database passwords

API keys

secret tokens
```

Use:

```
.env.example
```

Example:

```
MONGO_URI=

JWT_SECRET=

PORT=
```

---

# 20. Issue Reporting

When reporting bugs include:

## Title

Example:

```
Order total calculation incorrect
```

## Description

Include:

* Steps to reproduce
* Expected behavior
* Actual behavior
* Screenshots
* Error messages

---

# 21. Feature Requests

A feature request should include:

* Feature name
* Problem it solves
* Expected behavior
* Possible implementation idea

---

# 22. Documentation Updates

Any major feature should update:

```
docs/

API documentation

Database documentation

Feature documentation

README.md
```

---

# 23. Development Philosophy

Follow these principles:

* Keep code simple
* Build reusable components
* Write maintainable code
* Document important decisions
* Avoid unnecessary complexity
* Think about future scalability

---

# 24. Final Checklist Before Merge

```
[ ] Feature completed

[ ] Code reviewed

[ ] Tests passed

[ ] Documentation updated

[ ] No security issues

[ ] Branch merged successfully
```

---

# Thank You

Every contribution helps improve the Restaurant POS System and makes it more reliable, scalable, and useful for real-world restaurant operations.
