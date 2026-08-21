# API Design

## Restaurant POS System

**Version:** 1.0

---

# Purpose

This document defines all REST APIs used by the Restaurant POS application.

The APIs follow REST principles and use JSON for request and response bodies.

---

# Base URL

Development

```text
http://localhost:5000/api/v1
```

Production

```text
https://your-domain.com/api/v1
```

---

# API Standards

## Request

* Content-Type: application/json
* Accept: application/json

Example

```http
POST /api/v1/auth/login
Content-Type: application/json
```

---

## Response Format

Every API should return the following structure.

### Success

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": []
}
```

---

# Authentication

Protected APIs require JWT.

Header

```http
Authorization: Bearer <access_token>
```

---

# API Versioning

```text
/api/v1
```

Future versions

```text
/api/v2
```

---

# Authentication APIs

## Login

### POST

```text
/auth/login
```

Request

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "user": {
      "_id": "...",
      "name": "Admin",
      "role": "ADMIN"
    }
  }
}
```

---

## Logout

### POST

```text
/auth/logout
```

---

## Refresh Token

### POST

```text
/auth/refresh-token
```

---

# User APIs

## Get Profile

GET

```text
/users/me
```

---

## Get All Users

GET

```text
/users
```

Role

* ADMIN

---

## Create User

POST

```text
/users
```

---

## Update User

PUT

```text
/users/:id
```

---

## Delete User

DELETE

```text
/users/:id
```

---

# Category APIs

## Get Categories

GET

```text
/categories
```

---

## Get Category

GET

```text
/categories/:id
```

---

## Create Category

POST

```text
/categories
```

Request

```json
{
  "name": "Coffee"
}
```

---

## Update Category

PUT

```text
/categories/:id
```

---

## Delete Category

DELETE

```text
/categories/:id
```

---

# Menu Item APIs

## Get Menu Items

GET

```text
/menu-items
```

Query Parameters

| Parameter | Description        |
| --------- | ------------------ |
| category  | Filter by category |
| available | true / false       |
| search    | Search item        |

Example

```text
/menu-items?category=coffee
```

---

## Get Menu Item

GET

```text
/menu-items/:id
```

---

## Create Menu Item

POST

```text
/menu-items
```

Request

```json
{
  "name": "Chicken Burger",
  "category": "categoryId",
  "price": 150,
  "taxRate": 5,
  "available": true
}
```

---

## Update Menu Item

PUT

```text
/menu-items/:id
```

---

## Delete Menu Item

DELETE

```text
/menu-items/:id
```

---

# Customer APIs

## Get Customers

GET

```text
/customers
```

---

## Create Customer

POST

```text
/customers
```

---

## Update Customer

PUT

```text
/customers/:id
```

---

## Delete Customer

DELETE

```text
/customers/:id
```

---

# Order APIs

## Create Order

POST

```text
/orders
```

Request

```json
{
  "customerId": "optional",
  "orderType": "DINE_IN",
  "tableNo": 5,
  "items": [
    {
      "menuItemId": "itemId",
      "quantity": 2
    },
    {
      "menuItemId": "itemId2",
      "quantity": 1
    }
  ],
  "discount": 20,
  "paymentMethod": "CASH"
}
```

Response

```json
{
  "success": true,
  "message": "Order created",
  "data": {
    "orderId": "ORD-10025",
    "total": 345
  }
}
```

---

## Get Orders

GET

```text
/orders
```

Query Parameters

| Parameter | Description    |
| --------- | -------------- |
| page      | Pagination     |
| limit     | Items per page |
| status    | Order status   |
| date      | Filter by date |

---

## Get Order

GET

```text
/orders/:id
```

---

## Update Order Status

PATCH

```text
/orders/:id/status
```

Request

```json
{
  "status": "COMPLETED"
}
```

---

## Cancel Order

PATCH

```text
/orders/:id/cancel
```

---

## Delete Order

DELETE

```text
/orders/:id
```

Admin only.

---

# Payment APIs

## Make Payment

POST

```text
/payments
```

Request

```json
{
  "orderId": "orderId",
  "paymentMethod": "UPI",
  "amount": 345
}
```

---

## Payment History

GET

```text
/payments
```

---

# Bill APIs

## Generate Bill

GET

```text
/receipts/:orderId
```

Returns printable bill data.

---

## Reprint Bill

POST

```text
/receipts/:orderId/reprint
```

---

# Dashboard APIs

## Dashboard Summary

GET

```text
/dashboard/summary
```

Returns

* Today's Sales
* Today's Orders
* Pending Orders
* Revenue
* Best Selling Item

---

# Report APIs

## Daily Report

GET

```text
/reports/daily
```

---

## Weekly Report

GET

```text
/reports/weekly
```

---

## Monthly Report

GET

```text
/reports/monthly
```

---

## Sales Report

GET

```text
/reports/sales
```

---

# Settings APIs

## Get Settings

GET

```text
/settings
```

---

## Update Settings

PUT

```text
/settings
```

---

# HTTP Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 204  | No Content            |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 409  | Conflict              |
| 422  | Validation Error      |
| 500  | Internal Server Error |

---

# Role-Based Access Control

| API        | Admin | Manager | Cashier |
| ---------- | :---: | :-----: | :-----: |
| Login      |   ✓   |    ✓    |    ✓    |
| Dashboard  |   ✓   |    ✓    |    ✓    |
| Categories |   ✓   |    ✓    |    ✗    |
| Menu Items |   ✓   |    ✓    |    ✗    |
| Users      |   ✓   |    ✗    |    ✗    |
| Customers  |   ✓   |    ✓    |    ✓    |
| Orders     |   ✓   |    ✓    |    ✓    |
| Payments   |   ✓   |    ✓    |    ✓    |
| Reports    |   ✓   |    ✓    |    ✗    |
| Settings   |   ✓   |    ✗    |    ✗    |

---

# Naming Conventions

* Resource names use plural nouns.
* Use kebab-case for URLs.
* Use camelCase for JSON properties.
* Use UUID or MongoDB ObjectId for identifiers.
* Prefer `PATCH` for partial updates and `PUT` for full replacements.

---

# Future APIs

* Kitchen Display System (KDS)
* Table Management
* Inventory Management
* Coupon & Discount Engine
* Loyalty Points
* Multi-Branch Support
* QR Code Ordering
* Online Order Integration
* Real-Time Notifications (Socket.IO)
* Barcode Scanner Support
