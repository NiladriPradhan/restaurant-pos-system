# Order Management

## Version

- Version: 1.0
- Project: Restaurant POS System
- Module: Order Management

---

# Overview

The Order Management module is the heart of the Restaurant POS System.

Its responsibility is to create, update, track, and complete customer orders from the moment the cashier receives the order until the order is paid and completed.

Every order must be stored permanently in the database and should be available for future reporting.

---

# Objectives

- Create customer orders
- Add multiple menu items
- Modify existing orders
- Remove menu items
- Calculate totals automatically
- Save order history
- Track order status
- Print customer bill
- Generate sales reports

---

# Workflow

Customer Arrives

↓

Cashier Opens POS Screen

↓

Select Customer (Optional)

↓

Add Menu Items

↓

Update Quantity

↓

Apply Discount (Optional)

↓

Calculate Tax

↓

Choose Payment Method

↓

Confirm Order

↓

Save Order

↓

Print Receipt

↓

Order Completed

---

# Order Lifecycle

New Order

↓

Pending

↓

Preparing (Optional)

↓

Ready (Optional)

↓

Completed

↓

Archived

If customer cancels before payment:

Pending

↓

Cancelled

---

# Order Types

## Dine-In

Customer eats inside restaurant.

Properties

- Table Number
- Number of Guests
- Waiter Name

---

## Take Away

Customer takes food.

Properties

- Customer Name (Optional)
- Mobile Number (Optional)

---

## Delivery

Food delivered to customer.

Properties

- Customer Name
- Phone
- Address
- Delivery Partner

---

# Order Information

Each order contains:

| Field | Required |
|---------|----------|
| Order Number | Yes |
| Customer | No |
| Cashier | Yes |
| Order Type | Yes |
| Date | Yes |
| Time | Yes |
| Status | Yes |
| Items | Yes |
| Payment | Yes |

---

# Order Status

| Status | Description |
|---------|-------------|
| Pending | Waiting for payment |
| Paid | Payment successful |
| Preparing | Kitchen preparing |
| Ready | Food ready |
| Served | Customer received |
| Completed | Order closed |
| Cancelled | Order cancelled |
| Refunded | Payment refunded |

---

# Creating an Order

Cashier clicks

New Order

↓

Menu Screen Opens

↓

Select Category

↓

Select Item

↓

Item Added to Cart

↓

Repeat Until Complete

↓

Checkout

---

# Cart Rules

Each item contains

- Item Name
- Quantity
- Unit Price
- GST
- Discount
- Total

Example

| Item | Qty | Price |
|------|-----|-------|
| Coffee | 2 | ₹80 |
| Burger | 1 | ₹120 |

---

# Quantity Rules

Minimum Quantity

1

Maximum Quantity

No Limit

Buttons

+

-

Delete

---

# Editing Order

Cashier can

- Increase quantity
- Decrease quantity
- Remove item
- Add new item
- Change customer
- Change payment method

Cannot edit

Completed Orders

unless Admin permission is granted.

---

# Order Calculation

Formula

Subtotal

=

Sum of all item totals

Tax

=

Subtotal × GST

Discount

=

Manual Discount

Grand Total

=

Subtotal + Tax - Discount

Example

Coffee

₹80 × 2

=

₹160

Burger

₹120 × 1

=

₹120

Subtotal

₹280

GST (5%)

₹14

Discount

₹10

Grand Total

₹284

---

# Validation Rules

Before saving order

System checks

✔ Cart not empty

✔ Quantity greater than zero

✔ Item available

✔ Price exists

✔ Cashier logged in

✔ Payment selected

---

# Business Rules

## Rule 1

Order cannot be empty.

---

## Rule 2

Unavailable item cannot be added.

---

## Rule 3

Deleted menu items cannot be ordered.

---

## Rule 4

Completed orders cannot be edited.

---

## Rule 5

Cancelled orders cannot be paid.

---

## Rule 6

Every order receives a unique order number.

Example

ORD-20260804-00015

---

# Order Number Format

Format

ORD-YYYYMMDD-XXXXX

Example

ORD-20260804-00001

ORD-20260804-00002

ORD-20260804-00003

---

# MongoDB Schema

```javascript
const OrderSchema = {
    orderNumber: String,

    customer: ObjectId,

    cashier: ObjectId,

    orderType: String,

    items: [

        {

            menuItem: ObjectId,

            name: String,

            quantity: Number,

            price: Number,

            gst: Number,

            subtotal: Number

        }

    ],

    subtotal: Number,

    tax: Number,

    discount: Number,

    total: Number,

    paymentMethod: String,

    paymentStatus: String,

    status: String,

    createdAt: Date,

    updatedAt: Date
}
```

---

# REST API

## Get All Orders

GET

/api/orders

---

## Get Order

GET

/api/orders/:id

---

## Create Order

POST

/api/orders

---

## Update Order

PUT

/api/orders/:id

---

## Delete Order

DELETE

/api/orders/:id

(Admin Only)

---

## Cancel Order

PATCH

/api/orders/:id/cancel

---

## Complete Order

PATCH

/api/orders/:id/complete

---

# Sample Request

```json
{
  "customer": null,
  "orderType": "TakeAway",
  "items": [
    {
      "menuItem": "64a9xxxx",
      "quantity": 2
    },
    {
      "menuItem": "64b2xxxx",
      "quantity": 1
    }
  ],
  "paymentMethod": "Cash"
}
```

---

# Sample Response

```json
{
  "success": true,
  "message": "Order created successfully",
  "orderNumber": "ORD-20260804-00018",
  "total": 284
}
```

---

# Permissions

| Role | Permission |
|--------|------------|
| Admin | Full Access |
| Manager | Full Access |
| Cashier | Create/Edit/Complete |
| Kitchen | View Only |
| Waiter | View Assigned Orders |

---

# Error Messages

Cart is empty.

Item not available.

Invalid quantity.

Order not found.

Payment failed.

Order already completed.

Permission denied.

---

# UI Components

- New Order Button
- Category Sidebar
- Menu Grid
- Search Bar
- Shopping Cart
- Quantity Buttons
- Discount Input
- Tax Display
- Total Section
- Payment Dialog
- Print Button
- Cancel Button

---

# Edge Cases

- Customer changes order before payment.
- Menu item becomes unavailable while ordering.
- Payment gateway timeout.
- Duplicate payment request.
- Two cashiers attempt to edit the same order.
- Printer unavailable after payment.
- Network interruption during order submission.

---

# Future Enhancements

- Kitchen Display System (KDS) integration.
- Real-time order updates using Socket.IO.
- Order queue prioritization.
- Split bills for groups.
- Merge multiple tables into one bill.
- Hold and resume unfinished orders.
- Offline order creation with automatic sync.
- QR code linking to digital receipt.
- Customer loyalty points applied during checkout.
- Integration with inventory to deduct ingredient stock automatically.