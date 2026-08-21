# Database Design

## Project

Restaurant POS System

---

# Purpose

The database is responsible for storing all business data of the Restaurant POS application.

The design aims to achieve:

* Fast order processing
* Easy report generation
* Data consistency
* Scalability
* Easy maintenance
* Inventory tracking
* Sales analytics

Database: **MongoDB**

ODM: **Mongoose**

---

# Database Overview

```
Restaurant POS Database

├── Users
├── Roles
├── Categories
├── Menu Items
├── Customers
├── Tables
├── Orders
├── Order Items
├── Payments
├── Inventory
├── Stock Movements
├── Expenses
├── Coupons
├── Settings
├── Printers
└── Activity Logs
```

---

# Entity Relationship Overview

```
User
 │
 ├──────────────┐
 │              │
 │              ▼
 │           Orders
 │              │
 │              │
 │              ▼
 │         Order Items
 │              │
 │              ▼
 │          Menu Item
 │              │
 │              ▼
 │          Category

Customer
    │
    ▼
 Orders

Orders
    │
    ▼
Payments

Menu Item
    │
    ▼
Inventory
```

---

# Collections

## 1. users

Stores all application users.

Example:

```json
{
  "_id": "...",
  "name": "John",
  "email": "john@example.com",
  "password": "hashed_password",
  "role": "cashier",
  "phone": "9876543210",
  "isActive": true,
  "createdAt": "",
  "updatedAt": ""
}
```

Indexes

* email (Unique)
* role

---

## 2. roles

Stores available system roles.

Example

```json
{
  "_id": "...",
  "name": "Admin",
  "permissions": [
    "menu.create",
    "menu.update",
    "order.create"
  ]
}
```

Default Roles

* Admin
* Manager
* Cashier
* Waiter
* Kitchen

---

## 3. categories

Food categories.

Example

```json
{
  "_id": "...",
  "name": "Coffee",
  "description": "",
  "image": "",
  "isActive": true
}
```

---

## 4. menuItems

Stores restaurant menu.

Example

```json
{
  "_id": "...",
  "name": "Cold Coffee",
  "categoryId": "...",
  "price": 120,
  "tax": 5,
  "description": "",
  "image": "",
  "available": true,
  "preparationTime": 10,
  "createdAt": ""
}
```

Relationship

```
Category

1

↓

Many

Menu Items
```

---

## 5. customers

Stores customer information.

Walk-in customers are optional.

Example

```json
{
  "_id": "...",
  "name": "Rahul",
  "phone": "9999999999",
  "email": "",
  "address": "",
  "loyaltyPoints": 50
}
```

---

## 6. tables

Only required for dine-in restaurants.

Example

```json
{
  "_id": "...",
  "tableNumber": "T-05",
  "capacity": 4,
  "status": "Occupied"
}
```

Status

* Available
* Occupied
* Reserved
* Cleaning

---

## 7. orders

Most important collection.

Example

```json
{
  "_id": "...",
  "orderNumber": "ORD-10025",
  "customerId": "...",
  "cashierId": "...",
  "tableId": "...",
  "orderType": "Dine In",
  "items": [],
  "subtotal": 480,
  "discount": 20,
  "tax": 23,
  "grandTotal": 483,
  "paymentStatus": "Paid",
  "status": "Completed",
  "createdAt": ""
}
```

Order Status

* Pending
* Preparing
* Ready
* Served
* Completed
* Cancelled

Order Type

* Dine In
* Take Away
* Delivery

---

## 8. orderItems

Stores each purchased item.

Example

```json
{
  "_id": "...",
  "orderId": "...",
  "menuItemId": "...",
  "quantity": 2,
  "price": 120,
  "discount": 0,
  "tax": 12,
  "total": 252
}
```

Relationship

```
Order

1

↓

Many

Order Items
```

---

## 9. payments

Payment information.

Example

```json
{
  "_id": "...",
  "orderId": "...",
  "method": "UPI",
  "paidAmount": 500,
  "change": 17,
  "status": "Success",
  "transactionId": "TXN24568"
}
```

Payment Methods

* Cash
* UPI
* Card
* Wallet
* Split Payment

---

## 10. inventory

Stores ingredients.

Example

```json
{
  "_id": "...",
  "ingredient": "Milk",
  "unit": "Liter",
  "availableQuantity": 55,
  "minimumQuantity": 10,
  "supplier": "ABC Dairy"
}
```

---

## 11. stockMovements

Tracks inventory changes.

Example

```json
{
  "_id": "...",
  "ingredientId": "...",
  "type": "OUT",
  "quantity": 2,
  "reason": "Order",
  "referenceId": "ORD-10025"
}
```

Movement Types

* IN
* OUT
* WASTAGE
* ADJUSTMENT

---

## 12. expenses

Restaurant expenses.

Example

```json
{
  "_id": "...",
  "title": "Electric Bill",
  "amount": 8500,
  "category": "Utility",
  "date": ""
}
```

---

## 13. coupons

Discount coupons.

Example

```json
{
  "_id": "...",
  "code": "WELCOME10",
  "discountType": "Percentage",
  "value": 10,
  "minimumOrder": 300,
  "expiryDate": ""
}
```

---

## 14. settings

Restaurant configuration.

Example

```json
{
  "_id": "...",
  "restaurantName": "ABC Cafe",
  "address": "",
  "phone": "",
  "gstNumber": "",
  "currency": "INR",
  "taxPercentage": 5
}
```

---

## 15. printers

Thermal printer configuration.

Example

```json
{
  "_id": "...",
  "name": "Counter Printer",
  "paperSize": "80mm",
  "ipAddress": "",
  "isDefault": true
}
```

---

## 16. activityLogs

Stores user activities.

Example

```json
{
  "_id": "...",
  "userId": "...",
  "action": "Create Order",
  "module": "Orders",
  "ipAddress": "",
  "createdAt": ""
}
```

---

# Collection Relationships

```
Users
 │
 └──────────────┐
                │
                ▼
              Orders
                │
      ┌─────────┴──────────┐
      ▼                    ▼
 Order Items          Payments
      │
      ▼
 Menu Items
      │
      ▼
 Categories

Customers
      │
      ▼
 Orders

Inventory
      │
      ▼
Stock Movements
```

---

# Recommended Indexes

### Users

* email (unique)
* role

### Menu Items

* categoryId
* available

### Orders

* orderNumber (unique)
* createdAt
* customerId
* cashierId
* status

### Payments

* orderId
* method

### Inventory

* ingredient

---

# Naming Conventions

Collections

* users
* roles
* categories
* menuItems
* customers
* orders
* orderItems
* inventory
* payments
* expenses

Fields

Use camelCase.

Example

```
customerName
phoneNumber
paymentStatus
createdAt
updatedAt
```

---

# Data Integrity Rules

* Every order must have at least one order item.
* Deleted menu items should not affect old orders.
* Passwords must always be hashed.
* Email addresses must be unique.
* Order numbers must be unique.
* Inventory cannot become negative.
* Payment amount must equal the order total before marking an order as paid.
* Stock movements should always be recorded for inventory updates.

---

# Future Database Enhancements

* Multi-branch support
* Warehouse management
* Recipe-to-ingredient mapping
* Kitchen display synchronization
* Customer loyalty transactions
* Gift cards
* Refund and return history
* Employee attendance
* Payroll
* Supplier management
* Purchase orders
* Audit trails
* Offline synchronization
* Analytics data warehouse

---

# Summary

This MongoDB database design provides a scalable foundation for a Restaurant POS system. It supports user management, menu management, order processing, billing, inventory tracking, payments, reporting, and future expansion while maintaining clear relationships, efficient indexing, and data integrity.
