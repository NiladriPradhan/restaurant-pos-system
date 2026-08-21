# System Workflow

> Project: Restaurant POS System
>
> Tech Stack: MERN (MongoDB, Express.js, React.js, Node.js)

---

# Overview

This document explains the complete workflow of the Restaurant POS System from user login to order completion, payment processing, receipt printing, and reporting.

---

# Actors

| Role | Responsibility |
|------|----------------|
| Admin | Manage entire system |
| Manager | Monitor sales and reports |
| Cashier | Create customer orders and receive payments |
| Kitchen Staff | Prepare food |
| Customer | Places order |

---

# Complete Workflow

```text
                 START
                   │
                   ▼
          User Login (Cashier)
                   │
                   ▼
         Authentication Successful?
           │                  │
         YES                  NO
           │                  │
           ▼                  ▼
      POS Dashboard      Show Error
           │
           ▼
      New Customer Order
           │
           ▼
      Search Menu Item
           │
           ▼
      Add Item To Cart
           │
           ▼
     More Items Required?
      │               │
     YES              NO
      │               │
      └──────► Continue
                      │
                      ▼
          Review Cart Items
                      │
                      ▼
          Update Quantity?
             │            │
            YES           NO
             │            │
             ▼            ▼
       Update Cart     Continue
                      │
                      ▼
          Apply Discount
                      │
                      ▼
            Calculate Tax
                      │
                      ▼
          Calculate Grand Total
                      │
                      ▼
         Select Payment Method
                      │
        ┌─────────────┼──────────────┐
        │             │              │
        ▼             ▼              ▼
      Cash           UPI            Card
        │             │              │
        └─────────────┼──────────────┘
                      │
                      ▼
          Payment Successful?
             │             │
            YES            NO
             │             │
             ▼             ▼
       Save Order      Retry Payment
             │
             ▼
      Generate Invoice
             │
             ▼
     Print Thermal Receipt
             │
             ▼
 Send Order To Kitchen
             │
             ▼
 Kitchen Prepares Food
             │
             ▼
 Order Status Updated
             │
             ▼
 Completed
             │
             ▼
            END
```

---

# Login Workflow

## Step 1

Cashier opens the application.

---

## Step 2

Enter

- Email
- Password

---

## Step 3

Backend verifies

- User exists
- Password matches
- Account is active

---

## Step 4

Generate

- Access Token
- Refresh Token

---

## Step 5

Redirect to POS Dashboard.

---

# POS Workflow

## Step 1

Click

```
New Order
```

---

## Step 2

System creates a temporary order.

Example

```json
{
  "orderNumber": "ORD-20260804-001",
  "status": "Draft"
}
```

---

# Item Selection Workflow

Cashier can

- Search by name
- Search by category
- Search by barcode (future)
- Search using keyboard shortcut

Example

```
Coffee
Burger
Pizza
```

---

# Cart Workflow

After selecting an item

System adds

```text
Coffee x1
```

If selected again

```text
Coffee x2
```

instead of creating another row.

---

# Quantity Update Workflow

Cashier can

- Increase
- Decrease
- Remove Item

Example

```
Coffee

+

-

Delete
```

---

# Price Calculation Workflow

Formula

```
Item Total

=

Price × Quantity
```

Example

```
Coffee

₹80 × 2

=

₹160
```

---

Subtotal

```
160

+

120

=

280
```

GST

```
280 × 5%

=

14
```

Discount

```
20
```

Grand Total

```
280

+

14

-

20

=

274
```

---

# Payment Workflow

Supported

- Cash
- UPI
- Card

Future

- Split Payment
- Wallet

---

## Cash

Example

Customer gives

```
500
```

Total

```
274
```

Return

```
226
```

---

## UPI

Generate

- QR Code

Wait

```
Payment Success
```

---

## Card

Payment gateway confirms transaction.

---

# Order Saving Workflow

Backend stores

```json
{
  "orderNumber": "ORD-001",
  "items": [],
  "subtotal": 280,
  "tax": 14,
  "discount": 20,
  "grandTotal": 274,
  "paymentMethod": "Cash",
  "status": "Completed"
}
```

---

# Receipt Workflow

Receipt contains

- Restaurant Name
- Address
- GST Number
- Bill Number
- Date
- Cashier Name
- Items
- Tax
- Discount
- Total
- Payment Method

---

Example

```
ABC RESTAURANT

Bill No : 2056

Coffee x2

160

Burger x1

120

Subtotal

280

GST

14

Discount

20

Total

274

Thank You
```

---

# Kitchen Workflow

After payment

Kitchen receives

```
Order #2056

Coffee x2

Burger x1
```

Kitchen changes status

```
Preparing
```

↓

```
Ready
```

↓

```
Served
```

↓

```
Completed
```

---

# Dashboard Workflow

Every completed order updates

- Today's Revenue
- Today's Orders
- Popular Items
- Total Sales
- Pending Orders

Automatically.

---

# Daily Closing Workflow

Manager clicks

```
Close Day
```

System generates

- Total Orders
- Total Revenue
- Cash Sales
- UPI Sales
- Card Sales
- Refunds
- Discounts

Stores summary in database.

---

# Error Handling Workflow

## Invalid Login

```
Show Error

Invalid Email or Password
```

---

## Payment Failed

```
Retry Payment

or

Cancel Order
```

---

## Printer Offline

```
Unable to Print

Save Bill

Retry Printing
```

---

## Database Error

```
Transaction Failed

Please Try Again
```

---

# Future Workflow

- Table Reservation
- Dine-in Orders
- Online Orders
- Kitchen Display System (KDS)
- QR Menu Ordering
- Inventory Auto Deduction
- Loyalty Points
- Coupons
- Multi-Branch Support
- Offline Mode
- Real-Time Dashboard (Socket.IO)

---

# Workflow Summary

```text
Login
   │
   ▼
Dashboard
   │
   ▼
Create Order
   │
   ▼
Add Items
   │
   ▼
Review Cart
   │
   ▼
Apply Discount
   │
   ▼
Calculate Tax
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
Kitchen
   │
   ▼
Serve Food
   │
   ▼
Complete Order
   │
   ▼
Update Reports
```

---

# Next Document

**05-project-structure.md**

This document will define the complete monorepo folder structure, frontend architecture, backend architecture, shared packages, naming conventions, and development guidelines.