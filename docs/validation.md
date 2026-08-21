# Validation Rules
> File: `docs/25-validation.md`

---

# Purpose

This document defines all validation rules used throughout the Restaurant POS application.

Validation is performed at multiple levels:

- Client-side (React + React Hook Form + Zod)
- Server-side (Express + Zod/Joi + Mongoose)
- Database level (MongoDB)

Never trust client-side validation alone.

---

# Validation Layers

```
User Input
      │
      ▼
Frontend Validation
      │
      ▼
API Request
      │
      ▼
Backend Validation
      │
      ▼
Database Validation
      │
      ▼
Save Data
```

---

# General Rules

- Trim whitespace
- Reject empty values
- Validate data types
- Validate length
- Validate format
- Validate business rules
- Return meaningful error messages

Example

❌ Invalid

```
Name = "      "
```

✅ Valid

```
Name = "Chicken Burger"
```

---

# Authentication Validation

## Login

### Email

Required

Maximum Length

```
100 characters
```

Format

```
user@example.com
```

Examples

✅

```
admin@gmail.com
```

❌

```
admin

admin@

@gmail.com
```

---

### Password

Required

Minimum

```
8 characters
```

Maximum

```
64 characters
```

Must contain

- One uppercase letter
- One lowercase letter
- One number

Example

✅

```
Restaurant@123
```

❌

```
123

password

abcdefg
```

---

# Category Validation

## Category Name

Required

Minimum

```
2 characters
```

Maximum

```
50 characters
```

Examples

✅

```
Coffee

Pizza

Dessert
```

❌

```
""

A

AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
```

Cannot contain

```
Only spaces

Special symbols only
```

Unique

Two categories cannot have same name.

---

# Menu Item Validation

## Item Name

Required

Minimum

```
2
```

Maximum

```
100
```

Unique within category.

Example

```
Chicken Burger
```

---

## Price

Required

Numeric

Minimum

```
0
```

Maximum

```
100000
```

Examples

✅

```
80

150

250.50
```

❌

```
-20

ABC

NaN
```

---

## Description

Optional

Maximum

```
500 characters
```

---

## GST

Required

Allowed values

```
0

5

12

18

28
```

---

## Category

Must exist.

Cannot reference deleted category.

---

## Image

Optional

Allowed

```
jpg

jpeg

png

webp
```

Maximum Size

```
5 MB
```

---

# Customer Validation

## Name

Optional

Maximum

```
100 characters
```

---

## Phone

Optional

Must be

```
10 digits
```

Example

✅

```
9876543210
```

❌

```
123

98765

ABCDE
```

---

# Order Validation

Every order must contain at least one item.

---

## Order Items

Minimum

```
1 item
```

---

Each item

```
Menu Item

Quantity

Price
```

must exist.

---

## Quantity

Minimum

```
1
```

Maximum

```
999
```

---

## Unit Price

Cannot be negative.

---

## Subtotal

Server calculates subtotal.

Frontend value is ignored.

---

## Tax

Calculated by backend.

Client cannot modify.

---

## Discount

Minimum

```
0
```

Maximum

```
Subtotal
```

---

## Grand Total

Always calculated by backend.

Formula

```
Subtotal

+ Tax

- Discount
```

Never trust frontend calculation.

---

# Payment Validation

Allowed Methods

```
Cash

UPI

Card

Split Payment
```

---

## Cash Payment

Amount Received

Must be

```
>= Grand Total
```

Change

```
Amount Received

-

Grand Total
```

---

## Card Payment

Transaction ID required.

---

## UPI Payment

UPI Reference ID required.

---

## Split Payment

Total payment

Must equal

```
Grand Total
```

---

# Inventory Validation

Stock

Cannot become negative.

---

Purchased Quantity

Minimum

```
1
```

---

Unit Cost

Must be positive.

---

# User Validation

## Full Name

Required

Maximum

```
100 characters
```

---

## Email

Unique

---

## Password

Minimum

```
8 characters
```

Hash before saving.

Never store plain text.

---

## Role

Allowed

```
Admin

Manager

Cashier

Kitchen

Waiter
```

---

# Report Validation

Date Range

Start Date

Must be

```
<= End Date
```

---

Maximum report range

```
365 days
```

---

# Settings Validation

Restaurant Name

Required

Maximum

```
150 characters
```

---

GST Number

Validate according to GST format.

---

Currency

Allowed

```
INR

USD

EUR
```

---

Tax Percentage

Cannot exceed

```
100%
```

---

# File Upload Validation

Allowed Types

```
jpg

jpeg

png

webp

pdf
```

Maximum Size

```
5 MB
```

Reject executable files.

---

# API Validation

Every API request must validate

- Body
- Query Parameters
- Route Parameters
- Headers

Example

```
GET /orders?page=1&limit=20
```

Validate

```
page > 0

limit <= 100
```

---

# MongoDB Validation

Mongoose schema should validate

- Required fields
- Enum values
- String length
- Number range
- ObjectId format
- Unique indexes

---

# Error Response Format

Example

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "price",
      "message": "Price must be greater than or equal to 0"
    }
  ]
}
```

---

# Frontend Validation

Use

- React Hook Form
- Zod

Validate

- Required fields
- Numeric fields
- Email
- Phone
- Password
- File uploads

Display validation messages immediately below the corresponding input field.

---

# Backend Validation

Validate every incoming request.

Never trust frontend data.

Return

- HTTP 400 for invalid input
- HTTP 401 for unauthorized requests
- HTTP 403 for forbidden actions
- HTTP 404 for missing resources
- HTTP 409 for duplicate data
- HTTP 422 for business rule violations

---

# Business Rules

- Menu item price cannot be negative.
- Quantity must be greater than zero.
- Deleted menu items cannot be added to new orders.
- Completed orders cannot be edited.
- Cancelled orders cannot be paid.
- Payment amount must match the final total.
- Inventory cannot go below zero.
- Duplicate category names are not allowed.
- Duplicate menu item names within the same category are not allowed.
- Only Admin and Manager can change restaurant settings.
- Only authorized users can issue refunds.
- All monetary values must be rounded to two decimal places.

---

# Validation Checklist

| Validation | Frontend | Backend | Database |
|------------|----------|---------|----------|
| Required Fields | ✅ | ✅ | ✅ |
| Data Type | ✅ | ✅ | ✅ |
| Length | ✅ | ✅ | ✅ |
| Email Format | ✅ | ✅ | ❌ |
| Phone Format | ✅ | ✅ | ❌ |
| Numeric Range | ✅ | ✅ | ✅ |
| Enum Values | ✅ | ✅ | ✅ |
| Duplicate Data | ❌ | ✅ | ✅ |
| Business Rules | ❌ | ✅ | ❌ |
| Authentication | ❌ | ✅ | ❌ |
| Authorization | ❌ | ✅ | ❌ |
| File Upload | ✅ | ✅ | ❌ |

---

# Summary

A robust validation strategy protects the application from invalid input, accidental data corruption, and malicious requests. Every request should be validated on the client for a better user experience and validated again on the server before interacting with the database. Database-level constraints provide a final layer of protection to maintain data integrity.