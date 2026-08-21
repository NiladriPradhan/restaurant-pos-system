# POS Screen Documentation

**Project:** Restaurant POS System  
**Module:** Point of Sale (POS) Screen  
**Version:** 1.0  
**Status:** Planning

---

# 1. Overview

The POS (Point of Sale) Screen is the heart of the Restaurant POS application.

It allows the cashier/operator to:

- Search menu items
- Browse categories
- Add items to cart
- Update quantities
- Remove items
- Apply discounts
- Select payment method
- Generate customer bill
- Print receipt
- Save order to database

This screen should allow an operator to complete an order in less than **30 seconds**.

---

# 2. Objectives

The POS screen should be:

- Fast
- Simple
- Keyboard friendly
- Touch screen friendly
- Responsive
- Easy for beginners

---

# 3. User Roles

Only the following roles can access the POS Screen.

| Role | Access |
|-------|--------|
| Admin | ✅ |
| Manager | ✅ |
| Cashier | ✅ |
| Waiter | Optional |
| Kitchen | ❌ |

---

# 4. Workflow

```text
Customer Orders
        │
        ▼
Cashier Opens POS
        │
        ▼
Search Food Item
        │
        ▼
Add Item to Cart
        │
        ▼
Modify Quantity
        │
        ▼
Apply Discount (Optional)
        │
        ▼
Choose Payment
        │
        ▼
Generate Bill
        │
        ▼
Save Order
        │
        ▼
Print Receipt
        │
        ▼
Order Completed
```

---

# 5. Screen Layout

```
----------------------------------------------------------
 Restaurant POS

 Search Bar

----------------------------------------------------------
 Categories

 Coffee | Burger | Pizza | Drinks | Dessert

----------------------------------------------------------

Items

Coffee       Burger      Pizza

Tea          Fries       Coke

----------------------------------------------------------

Cart

Coffee x2

Burger x1

-----------------------

Subtotal

Tax

Discount

Grand Total

-----------------------

Payment

Cash

UPI

Card

Print

Complete Order
```

---

# 6. Main Sections

The POS Screen contains:

- Header
- Search Bar
- Category List
- Menu Item Grid
- Shopping Cart
- Order Summary
- Payment Section
- Action Buttons

---

# 7. Header

Displays:

- Restaurant Logo
- Restaurant Name
- Logged-in User
- Current Date
- Current Time
- Logout Button

Example

```
ABC Restaurant

Cashier : John

04-Aug-2026

12:45 PM
```

---

# 8. Search Bar

Purpose:

Quickly search menu items.

Example

```
Search...

Typing:

cof

Results

Coffee

Cold Coffee
```

Features

- Instant search
- Ignore uppercase/lowercase
- Search by

    - Name

    - Code

    - Category

---

# 9. Category Section

Displays all available categories.

Example

```
Coffee

Burger

Pizza

Snacks

Drinks

Dessert
```

Clicking a category filters menu items.

---

# 10. Menu Item Card

Each card contains:

- Image
- Name
- Price
- Availability

Example

```
Coffee

₹80

Available
```

Clicking the card adds the item to the cart.

---

# 11. Cart Section

Displays selected items.

Example

```
Coffee

Qty 2

₹160

-----------------

Burger

Qty 1

₹120
```

Each item includes:

- Name
- Quantity
- Price
- Total
- Remove Button

---

# 12. Quantity Controls

Operator can:

Increase Quantity

```
+
```

Decrease Quantity

```
-
```

Delete Item

```
🗑
```

Business Rules

Quantity cannot become zero.

If quantity becomes zero:

Remove item automatically.

---

# 13. Order Summary

Displays

```
Subtotal

GST

Discount

Service Charge

Grand Total
```

Example

```
Subtotal

₹280

GST

₹14

Discount

₹10

Grand Total

₹284
```

---

# 14. Discount

Supported:

- Percentage

Example

```
10%
```

- Flat

Example

```
₹50
```

Permission

Only:

- Admin
- Manager

can apply discounts.

---

# 15. Taxes

Tax is automatically calculated.

Example

```
GST 5%

Coffee

80

GST

4

Burger

120

GST

6

Total GST

10
```

---

# 16. Payment Methods

Supported

- Cash
- UPI
- Card
- Wallet
- Split Payment

Example

```
Cash

Customer Paid

₹500

Return

₹206
```

---

# 17. Action Buttons

Available buttons

```
Clear Cart

Hold Order

Print Bill

Complete Order

Cancel Order
```

---

# 18. Hold Order

Allows unfinished orders.

Example

```
Table 3

Saved

Resume Later
```

Useful for restaurants.

---

# 19. Bill Generation

After clicking

```
Complete Order
```

System will

- Validate cart
- Calculate totals
- Generate bill number
- Save MongoDB record
- Print receipt
- Clear cart

---

# 20. Receipt Example

```
--------------------------------

ABC RESTAURANT

Bill No

10025

Date

04-Aug-2026

Cashier

John

--------------------------------

Coffee x2

160

Burger x1

120

--------------------------------

Subtotal

280

GST

14

Discount

10

Grand Total

284

--------------------------------

Thank You

Visit Again

--------------------------------
```

---

# 21. Keyboard Shortcuts

| Shortcut | Action |
|-----------|--------|
| F1 | Search |
| F2 | Focus Cart |
| F3 | Payment |
| F4 | Print |
| F5 | Hold Order |
| F6 | Complete Order |
| Esc | Cancel |
| Delete | Remove Selected Item |

---

# 22. Validation Rules

Cart cannot be empty.

Quantity must be greater than zero.

Unavailable items cannot be added.

Discount cannot exceed subtotal.

Payment amount cannot be less than total.

---

# 23. Error Messages

Examples

```
Cart is empty.

Item unavailable.

Invalid quantity.

Payment failed.

Printer not connected.
```

---

# 24. Success Messages

```
Order Completed.

Bill Printed Successfully.

Order Saved.

Payment Successful.
```

---

# 25. MongoDB Collections Used

- orders
- menuItems
- categories
- users
- customers
- payments
- settings

---

# 26. APIs Used

```
GET /api/menu

GET /api/categories

POST /api/orders

POST /api/payments

GET /api/settings
```

---

# 27. Performance Requirements

- Search results in under 200 ms.
- Add item to cart instantly.
- Total recalculates immediately.
- Bill generation within 2 seconds.
- Receipt printing starts within 3 seconds.

---

# 28. Security Rules

- Only authenticated users can access the POS.
- Role-based permissions enforced.
- All order actions are logged.
- Prices cannot be modified by the client.
- Totals are recalculated on the server before saving.

---

# 29. Future Enhancements

- Barcode scanner support
- QR code ordering
- Kitchen Display System (KDS)
- Customer loyalty points
- Table management
- Multi-branch support
- Offline mode with sync
- Real-time order updates using Socket.IO

---

# 30. Module Summary

The POS Screen is the core module of the Restaurant POS System. It enables operators to efficiently create customer orders, calculate totals, process payments, print receipts, and store order records while maintaining speed, accuracy, and security.