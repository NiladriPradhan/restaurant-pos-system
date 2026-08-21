# User Roles

**Project:** Restaurant POS System  
**Tech Stack:** MERN (MongoDB, Express.js, React.js, Node.js)  
**Document Version:** 1.0

---

# 1. Purpose

This document defines the user roles and permissions for the Restaurant POS System.

A role determines what actions a user can perform within the application. Each user is assigned exactly one role, and access to features is controlled through Role-Based Access Control (RBAC).

---

# 2. Objectives

- Protect sensitive business data.
- Restrict unauthorized operations.
- Separate responsibilities between employees.
- Simplify permission management.
- Improve application security.

---

# 3. Available Roles

| Role | Description |
|------|-------------|
| Admin | Full access to the entire system |
| Manager | Manages daily restaurant operations |
| Cashier | Creates customer orders and prints bills |
| Waiter | Takes customer orders |
| Kitchen Staff | Views and updates food preparation status |

---

# 4. Role Hierarchy

```
Admin
   │
Manager
   │
 ├───────────────┐
 │               │
Cashier       Waiter
 │               │
 └──────┬────────┘
        │
 Kitchen Staff
```

Higher roles inherit the responsibilities of lower operational roles only where explicitly configured. Permissions should be granted explicitly rather than automatically.

---

# 5. Role Details

## 5.1 Admin

### Description

The Admin has unrestricted access to every feature of the application.

### Responsibilities

- Manage restaurant settings
- Manage employees
- Create user accounts
- Assign roles
- Manage menu
- Manage categories
- View reports
- Manage inventory
- Configure taxes
- Configure printers
- Backup data
- Restore database
- Delete orders (if business policy allows)

### Typical User

Restaurant Owner

---

## 5.2 Manager

### Description

Responsible for daily restaurant operations.

### Responsibilities

- View dashboard
- Manage menu
- Manage categories
- View inventory
- View all orders
- Update order status
- View reports
- Manage customers
- View employee performance

### Restrictions

Manager cannot:

- Create Admin accounts
- Change system configuration
- Delete database
- Modify security settings

---

## 5.3 Cashier

### Description

The Cashier operates the POS terminal.

### Responsibilities

- Login
- Create order
- Search menu
- Add items
- Update quantity
- Remove items
- Apply discount (within limit)
- Select payment method
- Print receipt
- View today's orders
- Reprint receipts

### Restrictions

Cashier cannot:

- Delete menu items
- Edit restaurant settings
- View financial reports
- Manage users
- Access inventory management

---

## 5.4 Waiter

### Description

Waiters take customer orders and send them to the kitchen.

### Responsibilities

- Login
- Create customer order
- Select table
- Add menu items
- Update order before confirmation
- Send order to kitchen
- View order status

### Restrictions

Waiter cannot:

- Accept payments
- Print final bill (unless permitted)
- View sales reports
- Manage menu
- Manage inventory

---

## 5.5 Kitchen Staff

### Description

Kitchen staff prepare food and update order progress.

### Responsibilities

- View incoming orders
- View order items
- Mark food as Preparing
- Mark food as Ready
- Notify cashier

### Restrictions

Kitchen Staff cannot:

- Create orders
- Receive payments
- View reports
- Edit menu
- Manage users

---

# 6. Permission Matrix

| Feature | Admin | Manager | Cashier | Waiter | Kitchen |
|----------|:-----:|:-------:|:--------:|:-------:|:--------:|
| Login | ✅ | ✅ | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | Limited | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Roles | ✅ | ❌ | ❌ | ❌ | ❌ |
| Categories | ✅ | ✅ | View | View | View |
| Menu Items | ✅ | ✅ | View | View | View |
| Inventory | ✅ | ✅ | View | ❌ | View |
| Create Order | ✅ | ✅ | ✅ | ✅ | ❌ |
| Edit Order | ✅ | ✅ | ✅ | Before Confirm | ❌ |
| Cancel Order | ✅ | ✅ | Limited | ❌ | ❌ |
| View Orders | ✅ | ✅ | Today's | Own | Kitchen Queue |
| Payment | ✅ | ✅ | ✅ | ❌ | ❌ |
| Print Receipt | ✅ | ✅ | ✅ | Optional | ❌ |
| Reports | ✅ | ✅ | Limited | ❌ | ❌ |
| Restaurant Settings | ✅ | ❌ | ❌ | ❌ | ❌ |

---

# 7. Order Lifecycle by Role

```
Customer Places Order
        │
        ▼
Waiter / Cashier Creates Order
        │
        ▼
Kitchen Receives Order
        │
        ▼
Preparing
        │
        ▼
Ready
        │
        ▼
Cashier Receives Payment
        │
        ▼
Receipt Printed
        │
        ▼
Completed
```

---

# 8. Authentication Rules

- Every user must have a unique email or username.
- Passwords are stored as hashed values.
- JWT authentication is required.
- Refresh tokens should be supported.
- Sessions expire automatically after inactivity.
- Users can only access permitted routes.

---

# 9. Authorization Rules

The backend must verify permissions on every protected API request.

Example:

```
Cashier

↓

POST /api/orders

↓

Permission Check

↓

Allowed

↓

Create Order
```

Example:

```
Cashier

↓

DELETE /api/users/123

↓

Permission Check

↓

Denied (403 Forbidden)
```

---

# 10. Default Permissions

## Admin

- Full Access

---

## Manager

- Operational Management
- Reports
- Menu
- Categories
- Inventory

---

## Cashier

- POS
- Billing
- Orders
- Payments
- Receipt Printing

---

## Waiter

- Table Orders
- Customer Orders
- Order Tracking

---

## Kitchen Staff

- Kitchen Queue
- Order Preparation
- Order Status Updates

---

# 11. Future Roles

The RBAC system should support adding new roles without major code changes.

Possible future roles:

- Delivery Partner
- Accountant
- Branch Manager
- Franchise Owner
- Inventory Manager
- Customer Support
- Auditor
- Super Admin

---

# 12. Security Guidelines

- Never trust frontend permissions.
- Always validate permissions on the backend.
- Hide unauthorized UI elements.
- Log unauthorized access attempts.
- Record all critical actions in an audit log.
- Use middleware for RBAC enforcement.

---

# 13. Summary

The Restaurant POS System uses Role-Based Access Control (RBAC) to ensure users can only perform actions appropriate to their responsibilities. This improves security, simplifies operations, and provides a scalable foundation for future enhancements.