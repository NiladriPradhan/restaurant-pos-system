# Bill Printing Module

**Project:** Restaurant POS System  
**Module:** Bill Printing  
**Version:** 1.0  
**Status:** Design Specification

---

# 1. Overview

The Bill Printing module is responsible for generating and printing a customer's receipt after an order has been placed and payment has been completed.

A printed bill should be:

- Easy to read
- Professional
- Accurate
- Fast to generate
- Compatible with thermal printers
- Printable on A4 printers
- Re-printable

---

# 2. Objectives

The system should:

- Generate bills automatically
- Calculate taxes
- Apply discounts
- Display payment information
- Show restaurant details
- Print receipts
- Allow reprinting previous bills
- Save every printed bill in the database

---

# 3. Supported Printer Types

## Thermal Printer

Paper Width

- 58 mm
- 80 mm

Common Interfaces

- USB
- LAN
- Bluetooth

Examples

- Epson TM-T82
- TVS RP3200
- XPrinter XP-58
- Rongta

---

## A4 Printer

Used for

- Restaurant invoice
- Office report
- GST invoice

---

# 4. Bill Generation Workflow

```
Customer Orders
        │
        ▼
Cashier Creates Order
        │
        ▼
Items Added To Cart
        │
        ▼
Discount Applied
        │
        ▼
Tax Calculated
        │
        ▼
Payment Completed
        │
        ▼
Order Saved
        │
        ▼
Generate Receipt
        │
        ▼
Print Bill
```

---

# 5. Bill Components

Every bill should contain the following sections.

## Header

Restaurant Logo

Restaurant Name

Restaurant Address

Phone Number

GST Number

FSSAI Number (Optional)

Invoice Title

---

## Order Information

Bill Number

Order Number

Date

Time

Cashier Name

Table Number (Optional)

Order Type

Examples

- Dine In
- Take Away
- Delivery

---

## Customer Information

Customer Name

Phone Number

Membership ID (Optional)

---

## Ordered Items

Each item should contain:

- Item Name
- Quantity
- Unit Price
- Total Price

Example

| Item | Qty | Price | Total |
|------|----:|------:|------:|
| Coffee | 2 | ₹80 | ₹160 |
| Burger | 1 | ₹120 | ₹120 |

---

## Summary

Subtotal

Discount

Tax

Service Charge

Round Off

Grand Total

Example

Subtotal

₹280

Discount

₹20

GST

₹13

Grand Total

₹273

---

## Payment Information

Payment Method

Cash Received

Change Returned

Transaction ID (UPI/Card)

Payment Status

Example

Payment

UPI

Transaction

TXN8745487

Status

Paid

---

## Footer

Thank You

Visit Again

Customer Support Number

Website

QR Code (Optional)

---

# 6. Thermal Receipt Layout

```
--------------------------------

        ABC RESTAURANT

     12 Main Road, Kolkata

 Phone : 9876543210

 GST : 19ABCDE1234F1Z5

--------------------------------

Bill No : INV-1024

Date    : 04-08-2026

Time    : 08:35 PM

Cashier : Rahul

Order   : Take Away

--------------------------------

Coffee      2 × 80      160

Burger      1 ×120      120

--------------------------------

Subtotal             280

Discount             -20

GST                  +13

--------------------------------

TOTAL                273

--------------------------------

Payment : Cash

Received : 300

Change   : 27

--------------------------------

Thank You

Visit Again

--------------------------------
```

---

# 7. Printing Options

The system should support:

- Print Immediately
- Preview Before Print
- Download PDF
- Email Receipt (Future)
- WhatsApp Receipt (Future)

---

# 8. Print Button Workflow

```
Click Print

      │

      ▼

Generate HTML

      │

      ▼

Load Print Template

      │

      ▼

Open Printer

      │

      ▼

Print Receipt

      │

      ▼

Mark Bill As Printed
```

---

# 9. Reprint Bill

Cashier should be able to:

- Search bill
- Open bill
- Click Reprint

Reprinted bills should display

```
********

COPY

********
```

at the top of the receipt.

---

# 10. Print Status

Possible values

| Status | Description |
|---------|-------------|
| Pending | Waiting for print |
| Printed | Successfully printed |
| Failed | Printer error |
| Reprinted | Printed again |

---

# 11. Receipt Number Format

Recommended format

```
INV-20260804-00001
```

Meaning

```
INV

Invoice

20260804

Date

00001

Daily Sequence
```

---

# 12. Tax Calculation

Example

Subtotal

₹500

GST

5%

```
GST = 500 × 5%

GST = 25
```

Grand Total

₹525

---

# 13. Discount Calculation

Types

### Percentage

```
10%
```

### Fixed

```
₹50
```

Example

Subtotal

₹400

Discount

10%

```
40

Total

360
```

---

# 14. Rounding Rule

Example

```
273.47

↓

273
```

or

```
273.68

↓

274
```

Configurable in Settings.

---

# 15. Printing Technology

Recommended package

```
react-to-print
```

Alternative

```
window.print()
```

---

# 16. Backend Responsibilities

The backend should:

- Save invoice
- Generate invoice number
- Store tax
- Store discount
- Save payment
- Save print status
- Save print timestamp

---

# 17. Database Schema

```javascript
{
    invoiceNumber: String,

    orderId: ObjectId,

    customerId: ObjectId,

    cashierId: ObjectId,

    subtotal: Number,

    discount: Number,

    tax: Number,

    serviceCharge: Number,

    total: Number,

    paymentMethod: String,

    paymentStatus: String,

    printStatus: String,

    printedAt: Date,

    createdAt: Date
}
```

---

# 18. REST API

## Generate Invoice

```
POST /api/orders/:id/invoice
```

---

## Print Invoice

```
POST /api/orders/:id/print
```

---

## Get Invoice

```
GET /api/invoices/:id
```

---

## Reprint

```
POST /api/invoices/:id/reprint
```

---

# 19. Validation Rules

- Cannot print an empty order.
- Payment must be completed before printing.
- Invoice number must be unique.
- Printed invoices cannot be deleted.
- Reprint action must be logged.

---

# 20. Error Handling

Possible errors

- Printer not connected
- Printer offline
- Paper finished
- Ink unavailable (A4 printer)
- Print service unavailable
- Invoice generation failed
- Duplicate invoice number

Example message

```
Printer is not connected.

Please check the printer and try again.
```

---

# 21. Audit Log

Every print event should be logged.

Example

| Action | User | Time |
|---------|------|------|
| Printed | Cashier | 08:35 PM |
| Reprinted | Manager | 09:15 PM |

---

# 22. Future Enhancements

- QR code payment
- QR code invoice verification
- Customer signature
- Barcode invoice
- Multi-language receipts
- Digital receipts via SMS
- Email receipts
- WhatsApp receipts
- Custom receipt templates
- Multi-branch invoice numbering
- Cloud printer support

---

# 23. Acceptance Criteria

- Bill prints within 2 seconds after payment.
- Receipt displays all ordered items with correct totals.
- Taxes and discounts are calculated accurately.
- Thermal and A4 printing are supported.
- Reprint functionality is available with "COPY" watermark.
- Every printed bill is stored in the database.
- Invoice numbers are unique.
- Print failures are logged with appropriate error messages.