# Payment System

## Version

- Project: Restaurant POS
- Module: Payment System
- Status: Planning
- Priority: High

---

# Purpose

The Payment System is responsible for collecting payments from customers,
calculating totals, generating receipts, storing transaction details,
and updating the order status.

The payment process starts after the cashier confirms the customer's order.

---

# Goals

- Fast checkout
- Accurate billing
- Multiple payment methods
- Printable receipt
- Secure transaction logging
- Easy refund support
- Daily payment reports

---

# Actors

| Role | Permission |
|------|------------|
| Cashier | Accept payments |
| Manager | View payments, Refund |
| Admin | Full access |
| Customer | Makes payment |

---

# Payment Workflow

```text
Customer Order
        │
        ▼
Review Cart
        │
        ▼
Calculate Total
        │
        ▼
Choose Payment Method
        │
        ▼
Receive Payment
        │
        ▼
Validate Payment
        │
        ▼
Save Transaction
        │
        ▼
Update Order Status
        │
        ▼
Generate Receipt
        │
        ▼
Print Receipt
```

---

# Supported Payment Methods

## Cash

Customer pays using cash.

Example

```
Total = ₹480

Customer Gives = ₹500

Change = ₹20
```

---

## UPI

Examples

- PhonePe
- Google Pay
- Paytm
- BHIM

Flow

```
Generate QR

↓

Customer Scan

↓

Payment Success

↓

Complete Order
```

---

## Credit Card

Supported

- Visa
- MasterCard
- RuPay

---

## Debit Card

Supported through POS machine.

---

## Wallet

Examples

- Amazon Pay
- Paytm Wallet

---

## Split Payment

Example

```
Total = ₹1000

Cash = ₹400

UPI = ₹600
```

---

# Payment Screen Layout

```
----------------------------------------------------

Subtotal

Tax

Discount

Grand Total

------------------------------------

Payment Method

( ) Cash

( ) UPI

( ) Card

( ) Split

------------------------------------

Amount Received

Change

------------------------------------

Cancel

Complete Payment

----------------------------------------------------
```

---

# Payment Information

Every payment stores

- Order ID
- Bill Number
- Payment ID
- Payment Method
- Amount Paid
- Tax
- Discount
- Grand Total
- Cash Received
- Change Returned
- Payment Status
- Payment Time
- Cashier

---

# Payment Status

| Status | Description |
|---------|-------------|
| Pending | Waiting for payment |
| Paid | Payment completed |
| Failed | Payment failed |
| Refunded | Money returned |
| Cancelled | Payment cancelled |

---

# Cash Payment

## Required Fields

| Field | Required |
|--------|----------|
| Amount Received | Yes |
| Total | Yes |

---

### Formula

```
Change = Amount Received - Grand Total
```

---

### Validation

Amount received must be

```
>= Grand Total
```

Otherwise

```
Insufficient Amount
```

---

# UPI Payment

Workflow

```
Generate QR

↓

Customer Scan

↓

Waiting

↓

Success

↓

Save Payment

↓

Print Bill
```

---

# Card Payment

Workflow

```
Swipe Card

↓

Enter PIN

↓

Bank Approval

↓

Payment Success

↓

Print Receipt
```

---

# Split Payment

Example

```
Total = ₹850

Cash = ₹300

UPI = ₹550
```

Validation

```
Cash + UPI = Total
```

---

# Payment Validation Rules

## Rule 1

Total cannot be zero.

---

## Rule 2

Negative payment not allowed.

---

## Rule 3

Payment method required.

---

## Rule 4

Cash received cannot be negative.

---

## Rule 5

Change cannot be negative.

---

## Rule 6

Order must exist.

---

## Rule 7

Cannot pay twice.

---

## Rule 8

Cancelled order cannot be paid.

---

# MongoDB Payment Schema

```javascript
{
    order: ObjectId,

    billNumber: String,

    paymentMethod: String,

    subtotal: Number,

    tax: Number,

    discount: Number,

    total: Number,

    amountReceived: Number,

    change: Number,

    transactionId: String,

    status: String,

    cashier: ObjectId,

    paidAt: Date
}
```

---

# Recommended Mongoose Schema

```javascript
const PaymentSchema = {

    order: {
        type: ObjectId,
        ref: "Order",
        required: true
    },

    billNumber: {
        type: String,
        required: true,
        unique: true
    },

    paymentMethod: {
        type: String,
        enum: [
            "Cash",
            "UPI",
            "Card",
            "Wallet",
            "Split"
        ]
    },

    subtotal: Number,

    tax: Number,

    discount: Number,

    total: Number,

    amountReceived: Number,

    change: Number,

    transactionId: String,

    status: {
        type: String,
        default: "Paid"
    },

    cashier: {
        type: ObjectId,
        ref: "User"
    }

}
```

---

# API Endpoints

## Create Payment

```
POST /api/payments
```

---

## Get All Payments

```
GET /api/payments
```

---

## Get Payment

```
GET /api/payments/:id
```

---

## Refund Payment

```
POST /api/payments/:id/refund
```

---

## Daily Payments

```
GET /api/payments/daily
```

---

## Monthly Payments

```
GET /api/payments/monthly
```

---

# Request Example

```json
{
    "orderId": "6890abc123456789",

    "paymentMethod": "Cash",

    "amountReceived": 500
}
```

---

# Success Response

```json
{
    "success": true,
    "message": "Payment Successful",

    "data": {

        "billNumber": "BILL-20260804-00021",

        "paymentMethod": "Cash",

        "change": 20,

        "status": "Paid"

    }
}
```

---

# Error Response

```json
{
    "success": false,

    "message": "Insufficient Amount"
}
```

---

# Receipt Generation

Receipt should contain

- Restaurant Name
- Address
- GST Number
- Bill Number
- Date & Time
- Cashier
- Ordered Items
- Quantity
- Price
- Subtotal
- Discount
- Tax
- Grand Total
- Payment Method
- Amount Received
- Change
- Thank You Message

---

# Security Rules

- Only authenticated users can accept payments.
- Only Cashier, Manager, and Admin can complete a payment.
- Refunds require Manager or Admin privileges.
- All payment events should be logged.
- A payment record must never be permanently deleted; use a soft-delete or audit trail if needed.

---

# Business Rules

1. One successful payment is allowed per order.
2. An order cannot be completed without a successful payment.
3. A receipt is generated only after payment succeeds.
4. Split payments must exactly equal the grand total.
5. Refunded payments must keep the original transaction history.
6. Every payment must have a unique bill number.
7. Daily sales reports are calculated from successful payments only.

---

# Future Enhancements

- Razorpay Integration
- Stripe Integration
- PayPal Integration
- NFC Payments
- QR Code Auto Detection
- Automatic GST Invoice
- E-mail Receipt
- SMS Receipt
- WhatsApp Receipt
- Offline Payment Queue
- Multi-currency Support