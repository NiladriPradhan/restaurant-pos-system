# Authorization & Role-Based Access Control (RBAC)

**Project:** Restaurant POS System  
**Tech Stack:** MERN (MongoDB, Express.js, React.js, Node.js)

---

# Purpose

Role-Based Access Control (RBAC) ensures that every user can only access the features and perform the actions permitted by their assigned role.

This improves:

- Security
- Data integrity
- Operational control
- Accountability
- Business workflow

---

# Authentication vs Authorization

## Authentication

Authentication answers:

> Who are you?

Example:

- Login using username and password
- JWT verification

---

## Authorization

Authorization answers:

> What are you allowed to do?

Example:

- Cashier can create bills.
- Cashier cannot delete menu items.
- Admin can manage users.

---

# User Roles

The system supports the following roles.

| Role | Description |
|-------|-------------|
| Admin | Full system access |
| Manager | Manages restaurant operations |
| Cashier | Creates customer orders and bills |
| Kitchen Staff | Views and updates food preparation status |
| Waiter | Creates and manages table orders |

---

# Permission Matrix

| Feature | Admin | Manager | Cashier | Kitchen | Waiter |
|----------|:----:|:-------:|:--------:|:--------:|:-------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Login | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Roles | ✅ | ❌ | ❌ | ❌ | ❌ |
| Menu Management | ✅ | ✅ | ❌ | ❌ | ❌ |
| Category Management | ✅ | ✅ | ❌ | ❌ | ❌ |
| Inventory | ✅ | ✅ | ❌ | ❌ | ❌ |
| Create Order | ✅ | ✅ | ✅ | ❌ | ✅ |
| Update Order | ✅ | ✅ | ✅ | ❌ | ✅ |
| Cancel Order | ✅ | ✅ | ✅ | ❌ | ❌ |
| Kitchen Queue | ✅ | ✅ | ❌ | ✅ | ❌ |
| Update Order Status | ✅ | ✅ | ❌ | ✅ | ❌ |
| Generate Bill | ✅ | ✅ | ✅ | ❌ | ❌ |
| Print Receipt | ✅ | ✅ | ✅ | ❌ | ❌ |
| Reports | ✅ | ✅ | ❌ | ❌ | ❌ |
| Settings | ✅ | ❌ | ❌ | ❌ | ❌ |

---

# User Flow

```text
User Opens POS
        │
        ▼
Login
        │
        ▼
JWT Generated
        │
        ▼
Request Protected Route
        │
        ▼
JWT Verification
        │
        ▼
Extract User Role
        │
        ▼
Permission Check
        │
   ┌────┴────┐
   │         │
Allowed   Denied
   │         │
   ▼         ▼
Continue   HTTP 403
```

---

# JWT Payload

```json
{
  "_id": "66f92d...",
  "name": "John",
  "role": "cashier"
}
```

The user's role is stored inside the JWT and used for authorization.

---

# User Schema

```javascript
{
  name: String,
  email: String,
  password: String,
  role: {
    type: String,
    enum: [
      "admin",
      "manager",
      "cashier",
      "kitchen",
      "waiter"
    ]
  },
  isActive: Boolean
}
```

---

# Authorization Middleware

## Authentication Middleware

Responsibilities:

- Read JWT
- Verify signature
- Decode payload
- Attach user to request

Example:

```javascript
req.user = {
    id: "...",
    role: "cashier"
}
```

---

## Authorization Middleware

Responsibilities:

- Check user role
- Compare with allowed roles
- Return **403 Forbidden** if access is denied

Example:

```javascript
authorize("admin")

authorize("admin", "manager")

authorize("cashier", "admin")
```

---

# Permission Examples

## Example 1

Cashier tries to access:

```
GET /users
```

Result

```
403 Forbidden
```

---

## Example 2

Admin accesses

```
DELETE /menu/12
```

Result

```
200 OK
```

---

## Example 3

Kitchen Staff

```
PATCH /orders/15/status
```

Allowed

```
Preparing

Ready
```

Not Allowed

```
Delete Order

Generate Bill

Manage Users
```

---

# Protected Routes

## Admin

```
/users

/roles

/settings

/reports

/menu

/categories

/inventory
```

---

## Manager

```
/dashboard

/orders

/menu

/categories

/reports

/inventory
```

---

## Cashier

```
/pos

/orders

/payment

/print
```

---

## Kitchen

```
/kitchen

/orders

/status
```

---

## Waiter

```
/tables

/orders

/menu
```

---

# Frontend Route Protection

React Router checks the logged-in user's role before rendering a page.

Example logic:

```
If role = Admin
    Show Admin Dashboard

If role = Cashier
    Show POS Screen

If role = Kitchen
    Show Kitchen Screen

Else
    Redirect to Unauthorized Page
```

---

# Sidebar Permissions

## Admin

```
Dashboard

Users

Menu

Categories

Inventory

Orders

Reports

Settings
```

---

## Cashier

```
Dashboard

POS

Orders

Print Bill
```

---

## Kitchen

```
Kitchen Queue

Today's Orders
```

---

## Waiter

```
Tables

Orders

Menu
```

---

# API Authorization Flow

```text
Client Request
      │
      ▼
JWT Middleware
      │
      ▼
Token Valid?
      │
 ┌────┴─────┐
 │          │
No         Yes
 │          │
401      Check Role
            │
      ┌─────┴─────┐
      │           │
   Allowed     Not Allowed
      │           │
      ▼           ▼
 Controller    403 Forbidden
```

---

# Error Responses

## Unauthorized

```json
{
  "success": false,
  "message": "Authentication required"
}
```

HTTP Status

```
401 Unauthorized
```

---

## Forbidden

```json
{
  "success": false,
  "message": "Access denied"
}
```

HTTP Status

```
403 Forbidden
```

---

# Business Rules

1. Every user must have exactly one role.
2. Only Admin can assign or change user roles.
3. Deleted or inactive users cannot log in.
4. Every protected API requires a valid JWT.
5. Every protected API validates user permissions.
6. Users cannot elevate their own permissions.
7. Unauthorized requests are logged for auditing.
8. Cashiers can only create, edit, and bill orders.
9. Kitchen staff can only update preparation status.
10. Managers cannot manage system users.

---

# Security Best Practices

- Store passwords using bcrypt hashing.
- Sign JWTs with a strong secret key.
- Use HTTPS in production.
- Set token expiration times.
- Validate every protected request on the server.
- Never trust frontend role checks alone.
- Hide unauthorized UI elements for better user experience, but always enforce authorization on the backend.
- Log failed authorization attempts for monitoring.

---

# Future Enhancements

- Permission-based access (fine-grained permissions instead of role-only).
- Multiple roles per user.
- Branch-specific permissions.
- Time-based access restrictions.
- Audit logs for all privileged actions.
- Super Admin role for multi-branch deployments.
- Dynamic permission management through an admin interface.