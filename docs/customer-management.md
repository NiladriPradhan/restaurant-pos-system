# Customer Management

## Module Information

| Property | Value |
|----------|-------|
| Module Name | Customer Management |
| Priority | High |
| Access | Cashier, Manager, Admin |
| Database Collection | customers |

---

# Overview

The Customer Management module stores customer information for billing, order history, loyalty programs, and future marketing.

The POS should support both:

- Walk-in Customers
- Registered Customers

A cashier can quickly create or select a customer while generating a bill.

---

# Objectives

- Save customer information
- Search existing customers
- View order history
- Track total spending
- Support loyalty programs
- Speed up billing process

---

# Customer Types

## 1. Walk-in Customer

Default customer.

Example

Name

```
Walk-in Customer
```

No phone number required.

No account is created.

---

## 2. Registered Customer

Information stored permanently.

Example

```
Name
Phone
Email
Address
Birthday
```

---

# Features

- Create Customer
- Edit Customer
- Delete Customer
- Search Customer
- Customer Profile
- Order History
- Loyalty Points
- Total Purchases
- Customer Notes

---

# Customer Information

## Basic Information

| Field | Required |
|---------|-----------|
| Name | Yes |
| Phone | Yes |
| Email | No |
| Address | No |
| Date of Birth | No |
| Gender | No |

---

# Additional Information

| Field | Description |
|---------|-------------|
| Loyalty Points | Reward points |
| Total Orders | Number of completed orders |
| Total Spending | Lifetime purchase amount |
| Last Visit | Latest order date |
| Notes | Staff notes |

---

# Customer Status

- Active
- Inactive
- Blocked

---

# Customer Workflow

```
Cashier Opens POS

        │

        ▼

Search Customer

        │

        ▼

Customer Found?

      /     \

    Yes      No

    │         │

    ▼         ▼

Select      Create Customer

    │         │

    └────┬────┘

         ▼

Create Order

         ▼

Generate Bill

         ▼

Save Order History

         ▼

Update Loyalty Points
```

---

# Customer Registration

Required Fields

```
Name

Phone
```

Optional

```
Email

Address

Birthday

Gender

Notes
```

---

# Customer Search

Search by

- Name
- Phone Number
- Customer ID

Example

```
9876543210

John

CUS00045
```

---

# Search Result

Display

```
Customer Name

Phone

Total Orders

Loyalty Points

Last Visit
```

---

# Customer Profile

Example

```
Customer ID

CUS00001

-------------------------

Name

John Smith

Phone

9876543210

Email

john@email.com

Address

New Delhi

Birthday

12 March

Points

250

Total Orders

18

Spent

₹14,350

Status

Active
```

---

# Order History

Display

```
Bill Number

Date

Items

Amount

Payment

Status
```

Example

```
INV-1002

12 Aug 2026

Burger

Coffee

₹340

Paid
```

---

# Loyalty Program

Example Rules

```
Every ₹100 spent

=

1 Point
```

Redeem

```
100 Points

=

₹100 Discount
```

Admin can configure rules.

---

# Customer Notes

Examples

```
Likes less spicy food

VIP Customer

Corporate Employee

Birthday Discount Eligible
```

---

# Customer Statistics

Display

```
Total Customers

Today's New Customers

Returning Customers

Active Customers

VIP Customers
```

---

# Validation Rules

## Name

- Required
- Minimum 2 characters
- Maximum 50 characters

---

## Phone

- Required
- Unique
- 10 digits

---

## Email

- Optional
- Valid email format

---

# Business Rules

## Rule 1

Phone number must be unique.

---

## Rule 2

Walk-in customer cannot earn loyalty points.

---

## Rule 3

Deleted customers are soft deleted.

---

## Rule 4

Customer history cannot be removed.

---

## Rule 5

A customer may have multiple orders.

---

# MongoDB Schema

```javascript
{
    _id,

    customerCode,

    name,

    phone,

    email,

    address,

    gender,

    birthday,

    loyaltyPoints,

    totalOrders,

    totalSpent,

    lastVisit,

    notes,

    status,

    createdAt,

    updatedAt
}
```

---

# API Endpoints

## Create Customer

```
POST /api/customers
```

---

## Get Customers

```
GET /api/customers
```

---

## Get Customer

```
GET /api/customers/:id
```

---

## Update Customer

```
PUT /api/customers/:id
```

---

## Delete Customer

```
DELETE /api/customers/:id
```

---

## Search Customer

```
GET /api/customers/search?keyword=john
```

---

## Customer Orders

```
GET /api/customers/:id/orders
```

---

# Permissions

| Role | Permission |
|------|------------|
| Cashier | View, Create, Update |
| Manager | Full Access |
| Admin | Full Access |

---

# UI Components

## Customer List

- Search Bar
- Add Customer Button
- Table
- Pagination
- Filters

---

## Customer Form

Fields

```
Name

Phone

Email

Address

Birthday

Gender

Notes
```

---

## Customer Details

Cards

```
Profile

Statistics

Recent Orders

Loyalty Points

Notes
```

---

# Edge Cases

- Duplicate phone number
- Empty customer name
- Invalid phone number
- Customer with no orders
- Walk-in customer selected
- Deleted customer searched
- Loyalty points become negative
- Invalid birthday
- Empty email
- Customer has thousands of orders

---

# Future Enhancements

- QR Code Membership
- Membership Card
- WhatsApp Bill Sharing
- SMS Notifications
- Birthday Wishes
- Email Promotions
- Membership Tiers (Silver, Gold, Platinum)
- Referral Rewards
- Customer Wallet
- AI-based Purchase Recommendations

---

# Success Criteria

The Customer Management module is considered complete when:

- Customers can be created and updated.
- Customers can be searched instantly.
- Customer profiles display complete purchase history.
- Loyalty points update automatically after completed orders.
- Walk-in customers are supported.
- Customer information integrates seamlessly with billing and reporting.