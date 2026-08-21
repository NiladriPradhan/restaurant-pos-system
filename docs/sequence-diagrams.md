# Sequence Diagrams

**Project:** Restaurant POS System

**Version:** 1.0

---

# Introduction

This document contains the major sequence diagrams used throughout the Restaurant POS system.

These diagrams describe how different actors and system components communicate with each other.

Actors:

- Cashier
- Admin
- Kitchen Staff
- Customer
- POS Client (React)
- Backend API (Express)
- MongoDB
- Thermal Printer

---

# System Components

```
Cashier
     │
React Client
     │
Express API
     │
MongoDB
     │
Thermal Printer
```

---

# 1. User Login

```text
Cashier
    │
    │ Login
    ▼
React Client
    │
    │ POST /auth/login
    ▼
Express API
    │
    │ Validate Credentials
    ▼
MongoDB
    │
    │ User Found
    ▲
Express API
    │
    │ Generate JWT
    ▼
React Client
    │
    │ Save Token
    ▼
Dashboard
```

---

# Login Flow

1. Cashier enters username and password.
2. React sends login request.
3. Server validates credentials.
4. Password is verified.
5. JWT token is generated.
6. Token returned.
7. Dashboard opens.

---

# 2. Load POS Screen

```text
Cashier
    │
    ▼
POS Screen
    │
    │ GET /categories
    ▼
Server
    │
    ▼
MongoDB
    │
    ▲
Categories
    │
Server
    │
    ▼
React

    │

GET /menu

    ▼

Server

    ▼

MongoDB

    ▲

Menu Items

    ▼

React

Display Menu
```

---

# Flow

- Categories loaded
- Menu loaded
- Search ready

---

# 3. Search Menu Item

```text
Cashier

    │

Search Coffee

    ▼

React

    │

GET /menu?search=coffee

    ▼

Server

    ▼

MongoDB

    ▲

Matching Items

    ▼

React

Display Results
```

---

# 4. Add Item to Cart

```text
Cashier

    │

Click Coffee

    ▼

React

    │

Add Item

    ▼

Cart State

    │

Calculate Total

    ▼

Update UI
```

---

# Flow

- Item added
- Quantity = 1
- Total updated instantly

---

# 5. Increase Quantity

```text
Cashier

    │

+

    ▼

Cart

    │

Quantity +1

    ▼

Recalculate

    ▼

Update Total
```

---

# 6. Remove Item

```text
Cashier

    │

Delete

    ▼

Cart

    │

Remove Item

    ▼

Recalculate

    ▼

Update UI
```

---

# 7. Place Order

```text
Cashier

    │

Click Checkout

    ▼

React

    │

POST /orders

    ▼

Express API

    │

Validate Order

    ▼

MongoDB

Save Order

    ▲

Order ID

    ▼

Express

Return Success

    ▼

React
```

---

# Order Creation Steps

1. Validate items.
2. Validate quantities.
3. Calculate totals.
4. Save order.
5. Return Order ID.

---

# 8. Print Receipt

```text
Cashier

    │

Print

    ▼

React

    │

Generate Receipt

    ▼

Browser Print

    │

Send

    ▼

Thermal Printer

    │

Receipt Printed
```

---

# Receipt Workflow

```
Create HTML

↓

Format Receipt

↓

Open Print Window

↓

Print

↓

Close
```

---

# 9. Kitchen Order Flow

```text
Cashier

    │

Checkout

    ▼

Server

    │

Save Order

    ▼

MongoDB

    │

Notify

    ▼

Kitchen Screen

    │

Display New Order
```

---

# Kitchen Processing

```text
Kitchen

    │

Accept Order

    ▼

Preparing

    ▼

Ready

    ▼

Served
```

---

# 10. Update Order Status

```text
Kitchen

    │

Ready

    ▼

React

    │

PUT /orders/:id

    ▼

Server

    ▼

MongoDB

Update Status

    ▲

Success

    ▼

Kitchen Screen
```

---

# Status Lifecycle

```
Pending

↓

Preparing

↓

Ready

↓

Served

↓

Completed
```

Cancelled can happen from any stage before completion.

---

# 11. Customer Payment

```text
Cashier

    │

Select Payment

    ▼

React

    │

Cash / Card / UPI

    ▼

Server

    │

Save Payment

    ▼

MongoDB

    ▲

Success

    ▼

Receipt
```

---

# 12. View Orders

```text
Cashier

    │

Orders Page

    ▼

React

    │

GET /orders

    ▼

Server

    ▼

MongoDB

    ▲

Orders

    ▼

React

Display Table
```

---

# 13. Cancel Order

```text
Cashier

    │

Cancel

    ▼

Server

    │

Check Status

    ▼

MongoDB

    │

Update Status

    ▲

Cancelled

    ▼

React
```

---

# 14. Admin Adds Menu Item

```text
Admin

    │

New Menu Item

    ▼

React

    │

POST /menu

    ▼

Server

    │

Validate

    ▼

MongoDB

Insert Item

    ▲

Created

    ▼

React
```

---

# 15. Daily Report

```text
Admin

    │

Open Report

    ▼

React

    │

GET /reports/daily

    ▼

Server

    │

Aggregate Orders

    ▼

MongoDB

    ▲

Totals

    ▼

Server

    ▼

React
```

---

# 16. Logout

```text
Cashier

    │

Logout

    ▼

React

    │

Remove Token

    ▼

Login Screen
```

---

# Complete Order Lifecycle

```text
Customer Places Order
            │
            ▼
Cashier Creates Cart
            │
            ▼
Items Added
            │
            ▼
Calculate Total
            │
            ▼
Payment
            │
            ▼
Save Order
            │
            ▼
Print Receipt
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
Served
            │
            ▼
Completed
```

---

# Overall System Sequence

```text
Customer
    │
    ▼
Cashier
    │
    ▼
React POS
    │
    ▼
Express API
    │
    ▼
MongoDB
    │
    ▼
Printer
    │
    ▼
Kitchen
```

---

# Summary

This document covers the primary interactions within the Restaurant POS system, including:

- User authentication
- Loading menu and categories
- Searching and managing cart items
- Creating and storing orders
- Processing payments
- Printing receipts
- Kitchen order workflow
- Updating order statuses
- Managing menu items
- Viewing reports
- Logging out

These sequence diagrams provide a clear blueprint for implementing the frontend, backend, database interactions, and operational workflow of the Restaurant POS application.