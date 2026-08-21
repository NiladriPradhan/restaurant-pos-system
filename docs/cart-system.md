# Cart System

**Version:** 1.0.0

**Module:** POS (Point of Sale)

**Status:** Draft

---

# Overview

The Cart System is the core component of the Restaurant POS application.

It temporarily stores all items selected by the cashier before the order is finalized and payment is completed.

The cart should provide fast operations, instant calculations, and a simple user experience because it will be used continuously during business hours.

---

# Objectives

- Add menu items to cart
- Update item quantity
- Remove items
- Clear cart
- Apply discounts
- Calculate taxes
- Calculate subtotal
- Calculate grand total
- Add customer information
- Generate printable order

---

# Actors

| Role | Permission |
|-------|------------|
| Cashier | Full Access |
| Manager | Full Access |
| Admin | Full Access |
| Kitchen | No Access |

---

# Cart Workflow

```text
Open POS

↓

Select Category

↓

Click Food Item

↓

Item Added to Cart

↓

Increase / Decrease Quantity

↓

Apply Discount

↓

Apply Tax

↓

Calculate Total

↓

Select Payment

↓

Generate Order

↓

Print Receipt

↓

Clear Cart
```

---

# Cart UI Layout

```
-----------------------------------------------------

Search

-----------------------------------------------------

Categories

Coffee

Burger

Pizza

Drinks

-----------------------------------------------------

Menu Items

☕

Coffee

₹80

[Add]

🍔

Burger

₹120

[Add]

-----------------------------------------------------

Cart

Coffee     x2

Burger     x1

---------------------

Subtotal

₹280

Discount

₹20

GST

₹13

Grand Total

₹273

---------------------

Cash

Card

UPI

---------------------

Place Order

Print Bill

-----------------------------------------------------
```

---

# Cart Data Structure

```ts
Cart

{

items: [],

subtotal: number,

discount: number,

tax: number,

total: number,

customer,

paymentMethod

}
```

---

# Cart Item Structure

```ts
CartItem

{

menuItemId,

name,

price,

quantity,

gst,

subtotal

}
```

---

# Business Rules

## Add Item

When cashier clicks a menu item:

- If item does not exist
  - Add new item
  - Quantity = 1

- If item already exists
  - Increase quantity by 1

Example

```
Coffee

↓

Coffee x1

↓

Coffee clicked again

↓

Coffee x2
```

---

## Increase Quantity

```
+

Coffee x2

↓

Coffee x3
```

---

## Decrease Quantity

```
-

Coffee x3

↓

Coffee x2
```

If quantity becomes zero

Remove item automatically.

---

## Remove Item

Cashier can click delete icon.

```
Coffee x2

Delete

↓

Removed
```

---

## Clear Cart

Remove all cart items.

Confirmation dialog

```
Are you sure?

Yes

No
```

---

# Calculations

## Item Subtotal

```
subtotal = price × quantity
```

Example

```
Coffee

80 × 2

=

160
```

---

## Cart Subtotal

```
Subtotal

=

Sum of all item subtotals
```

Example

```
Coffee

160

Burger

120

Subtotal

280
```

---

## Discount

Supported Types

- Percentage
- Fixed Amount

Example

```
Subtotal

500

Discount

10%

=

50

Total

450
```

Fixed

```
Subtotal

500

Discount

₹40

Total

460
```

---

## Tax Calculation

Tax is calculated after discount.

Formula

```
Taxable Amount

=

Subtotal

-

Discount
```

```
Tax

=

Taxable Amount × GST%
```

Example

```
Subtotal

500

Discount

50

Taxable

450

GST

5%

Tax

22.5
```

---

## Grand Total

Formula

```
Grand Total

=

Subtotal

-

Discount

+

Tax
```

Example

```
Subtotal

500

Discount

50

Tax

22.5

Grand Total

472.5
```

---

# Validation Rules

## Quantity

Minimum

```
1
```

Maximum

Restaurant configurable.

Default

```
99
```

---

## Discount

Cannot exceed subtotal.

Example

```
Subtotal

500

Discount

700

Invalid
```

---

## Empty Cart

Cannot place order.

Display

```
Cart is empty.
```

---

## Negative Values

Not allowed.

---

# Customer Information

Optional

```
Walk-in Customer
```

Or

```
Customer Name

Phone Number
```

---

# Payment Methods

- Cash
- Card
- UPI
- Split Payment

---

# Split Payment Example

```
Total

₹500

Cash

₹200

UPI

₹300
```

Validation

```
Cash + UPI

=

Total
```

---

# Cart States

| State | Description |
|---------|------------|
| Empty | No Items |
| Active | Items Added |
| Paid | Payment Completed |
| Printed | Receipt Printed |
| Cancelled | Order Cancelled |

---

# API Integration

## Calculate Cart

```
POST

/api/cart/calculate
```

Response

```json
{
  "subtotal": 280,
  "discount": 20,
  "tax": 13,
  "total": 273
}
```

---

## Create Order

```
POST

/api/orders
```

---

# Redux / Zustand State

```ts
interface CartState {

items: CartItem[];

subtotal: number;

discount: number;

tax: number;

total: number;

customer: Customer | null;

paymentMethod: string | null;

}
```

---

# Edge Cases

## Item Out of Stock

Show

```
Item is unavailable.
```

Do not add item.

---

## Menu Price Changed

Cart should keep the price captured at the time the item was added.

---

## Duplicate Clicks

Rapid clicking should only increase quantity correctly.

---

## Internet Lost

If offline mode is enabled

- Keep cart in memory
- Retry order submission later

---

## Session Timeout

Warn cashier before logout if cart contains items.

---

# Performance Requirements

- Add item in less than 100 ms
- Quantity update should be instant
- Cart calculations should update automatically
- Support at least 200 menu items without noticeable lag

---

# Security

- Validate all totals on the server.
- Never trust client-side calculations.
- Log every completed order.
- Only authorized users can create orders.

---

# Future Enhancements

- Notes per item (e.g., "No Onion", "Extra Cheese")
- Combo meals
- Happy hour pricing
- Coupon codes
- Loyalty points
- Kitchen order tickets (KOT)
- Hold/Resume cart
- Multiple active carts
- Table-wise carts
- Barcode scanning
- QR code ordering

---

# Acceptance Criteria

- Cashier can add items to the cart.
- Duplicate item selection increases quantity instead of creating a new row.
- Cart totals update automatically.
- Discounts and taxes are calculated correctly.
- Empty carts cannot be submitted.
- Orders are successfully sent to the backend.
- Receipt is ready for printing after successful payment.
- Cart is cleared after order completion.