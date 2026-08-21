# Database Schema

**Project:** Restaurant POS System

**Database:** MongoDB

**ODM:** Mongoose

---

# Overview

The Restaurant POS database is designed to support:

- Authentication
- Role-Based Access Control (RBAC)
- Menu Management
- Category Management
- Customer Management
- Order Processing
- Payment Tracking
- Inventory Management
- Expense Tracking
- Restaurant Settings
- Sales Reports

---

# Collections

| Collection | Purpose |
|------------|---------|
| users | Store user accounts |
| roles | Store available roles |
| categories | Food categories |
| menuItems | Food & beverage items |
| customers | Customer information |
| orders | Customer orders |
| orderItems | Ordered menu items (optional if embedded) |
| payments | Payment details |
| inventoryItems | Inventory stock |
| stockTransactions | Inventory movement |
| expenses | Restaurant expenses |
| settings | Restaurant configuration |

---

# Entity Relationship

```
Roles
   │
   │ 1
   │
   ▼
Users
   │
   │
   ├──────────────┐
   │              │
   ▼              ▼
Orders         Payments
   │
   │
   ▼
Customers

Orders
   │
   ▼
Menu Items
   ▲
   │
Categories

Inventory Items
   │
   ▼
Stock Transactions
```

---

# users Collection

Stores all restaurant employees.

```javascript
{
  _id: ObjectId,

  fullName: String,

  email: String,

  phone: String,

  password: String,

  role: ObjectId,

  isActive: Boolean,

  lastLogin: Date,

  createdAt: Date,

  updatedAt: Date
}
```

Indexes

```
email (Unique)

phone (Unique)
```

---

# roles Collection

```javascript
{
   _id: ObjectId,

   name: String,

   permissions: [

      String

   ],

   description: String,

   createdAt: Date
}
```

Example

```
Admin

Manager

Cashier

Kitchen

Waiter
```

---

# categories Collection

```javascript
{
   _id: ObjectId,

   name: String,

   image: String,

   description: String,

   isActive: Boolean,

   sortOrder: Number,

   createdAt: Date,

   updatedAt: Date
}
```

Example

```
Coffee

Burger

Pizza

Dessert

Cold Drinks
```

---

# menuItems Collection

```javascript
{
   _id: ObjectId,

   name: String,

   category: ObjectId,

   description: String,

   price: Number,

   taxPercentage: Number,

   image: String,

   sku: String,

   available: Boolean,

   preparationTime: Number,

   createdAt: Date,

   updatedAt: Date
}
```

Reference

```
category

→ categories._id
```

---

# customers Collection

```javascript
{
   _id: ObjectId,

   customerType: String,

   name: String,

   phone: String,

   email: String,

   address: String,

   loyaltyPoints: Number,

   notes: String,

   createdAt: Date
}
```

Customer Types

```
Walk-in

Regular

VIP
```

---

# orders Collection

```javascript
{
   _id: ObjectId,

   orderNumber: String,

   customer: ObjectId,

   cashier: ObjectId,

   items: [

      {

         menuItem: ObjectId,

         itemName: String,

         quantity: Number,

         price: Number,

         tax: Number,

         discount: Number,

         subtotal: Number

      }

   ],

   subtotal: Number,

   taxAmount: Number,

   discountAmount: Number,

   grandTotal: Number,

   paymentStatus: String,

   orderStatus: String,

   paymentMethod: String,

   notes: String,

   createdAt: Date,

   updatedAt: Date
}
```

Payment Status

```
Pending

Paid

Refunded
```

Order Status

```
Pending

Preparing

Ready

Served

Completed

Cancelled
```

Payment Method

```
Cash

UPI

Card

Split
```

---

# payments Collection

```javascript
{
   _id: ObjectId,

   order: ObjectId,

   amount: Number,

   paymentMethod: String,

   transactionId: String,

   receivedBy: ObjectId,

   paymentDate: Date,

   notes: String
}
```

---

# inventoryItems Collection

```javascript
{
   _id: ObjectId,

   name: String,

   unit: String,

   currentStock: Number,

   minimumStock: Number,

   purchasePrice: Number,

   supplier: String,

   isActive: Boolean,

   createdAt: Date
}
```

Example

```
Milk

Coffee Powder

Bread

Cheese

Chicken
```

---

# stockTransactions Collection

```javascript
{
   _id: ObjectId,

   inventoryItem: ObjectId,

   transactionType: String,

   quantity: Number,

   reason: String,

   reference: String,

   createdBy: ObjectId,

   createdAt: Date
}
```

Transaction Types

```
Purchase

Consumption

Adjustment

Waste

Return
```

---

# expenses Collection

```javascript
{
   _id: ObjectId,

   title: String,

   category: String,

   amount: Number,

   expenseDate: Date,

   paymentMethod: String,

   description: String,

   createdBy: ObjectId
}
```

---

# settings Collection

Only one document is required.

```javascript
{
   _id: ObjectId,

   restaurantName: String,

   address: String,

   phone: String,

   email: String,

   gstNumber: String,

   currency: String,

   taxPercentage: Number,

   logo: String,

   receiptFooter: String,

   printerName: String,

   timezone: String,

   updatedAt: Date
}
```

---

# Collection Relationships

```
roles

1 ---- N

users

---------------------------------

categories

1 ---- N

menuItems

---------------------------------

customers

1 ---- N

orders

---------------------------------

users

1 ---- N

orders

---------------------------------

orders

1 ---- N

payments

---------------------------------

inventoryItems

1 ---- N

stockTransactions
```

---

# Recommended Indexes

## users

```
email

phone
```

---

## menuItems

```
name

category

available
```

---

## customers

```
phone

name
```

---

## orders

```
orderNumber

customer

cashier

createdAt

orderStatus
```

---

## payments

```
order

paymentDate
```

---

## inventoryItems

```
name

currentStock
```

---

# Soft Delete Strategy

Instead of permanently deleting records:

```javascript
{
   isDeleted: Boolean,

   deletedAt: Date
}
```

Applicable Collections

- Users
- Categories
- Menu Items
- Customers
- Inventory Items

---

# Audit Fields

Every collection should include:

```javascript
createdBy

updatedBy

createdAt

updatedAt
```

---

# Naming Convention

Collection Names

```
users

roles

categories

menuItems

customers

orders

payments

inventoryItems

stockTransactions

expenses

settings
```

Field Naming

```
camelCase
```

Examples

```
grandTotal

paymentMethod

customerName

createdAt

updatedAt
```

---

# Future Enhancements

- Multiple restaurant branches
- Kitchen Display System (KDS)
- Table reservation
- Table management
- Combo meals
- Coupon management
- Loyalty rewards
- Barcode support
- QR ordering
- Online ordering integration
- Delivery partner integration
- Multi-currency support
- Offline synchronization

---

# Summary

The database schema is normalized while keeping frequently accessed order item data embedded within the `orders` collection for fast billing and receipt generation. It is designed to scale from a small café to a multi-branch restaurant with minimal structural changes.