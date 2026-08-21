# Settings Module

## Document Information

| Field | Value |
|-------|--------|
| Module | Settings |
| Version | 1.0 |
| Priority | High |
| Status | Planning |
| Tech Stack | MERN |

---

# Purpose

The **Settings Module** allows the restaurant owner or administrator to configure the Restaurant POS system without modifying the source code.

All configurable values such as restaurant information, taxes, printing preferences, invoice format, payment methods, and application preferences are managed from this module.

---

# Objectives

- Store restaurant information.
- Configure tax settings.
- Configure bill printing.
- Manage payment methods.
- Configure application preferences.
- Manage receipt footer.
- Backup and restore settings.
- Control system-wide configurations.

---

# Access Control

| Role | Permission |
|------|------------|
| Admin | Full Access |
| Manager | View Only (Optional) |
| Cashier | No Access |
| Kitchen | No Access |

---

# Main Sections

```
Settings
│
├── Restaurant Information
├── Tax Settings
├── Invoice Settings
├── Receipt Settings
├── Payment Settings
├── Printer Settings
├── Currency Settings
├── Order Settings
├── Security Settings
├── Backup & Restore
├── Application Settings
└── About
```

---

# Restaurant Information

## Purpose

Stores the restaurant's basic information.

### Fields

| Field | Required |
|--------|----------|
| Restaurant Name | Yes |
| Owner Name | No |
| GST/VAT Number | Yes |
| Phone Number | Yes |
| Email | No |
| Website | No |
| Address | Yes |
| City | Yes |
| State | Yes |
| Country | Yes |
| ZIP Code | Yes |
| Logo | Optional |

---

## Example

```
Restaurant Name

Food Corner

GST

19ABCDE1234F1Z5

Phone

9876543210

Address

Salt Lake Sector V
Kolkata
```

---

# Tax Settings

## Fields

| Field | Example |
|--------|----------|
| Enable Tax | Yes |
| Tax Name | GST |
| Tax Percentage | 5% |
| Inclusive Tax | No |
| Exclusive Tax | Yes |

---

## Business Rules

- Tax cannot be negative.
- Maximum tax configurable.
- Can disable tax completely.

---

# Currency Settings

## Supported Fields

```
Currency

₹ INR

$ USD

€ EUR
```

---

Additional Fields

| Field | Example |
|--------|----------|
| Currency Symbol | ₹ |
| Decimal Places | 2 |
| Thousands Separator | , |

---

# Receipt Settings

## Receipt Header

```
Food Corner Restaurant

Welcome

Thank You
```

---

## Receipt Footer

```
Thank You

Visit Again

Powered by Restaurant POS
```

---

## Receipt Options

- Print Logo
- Print GST Number
- Print Address
- Print Phone Number
- Print QR Code
- Print Date & Time
- Print Cashier Name
- Print Customer Name
- Print Payment Method

---

# Invoice Settings

Invoice Prefix

```
INV-
```

Example

```
INV-1001

INV-1002

INV-1003
```

---

Invoice Options

- Auto Increment
- Reset Every Year
- Reset Every Month
- Manual Prefix

---

# Payment Settings

Supported Payment Methods

```
Cash

UPI

Card

Wallet

Split Payment
```

---

Business Rules

- Enable or Disable payment methods.
- Default payment method.
- Require payment confirmation.

---

# Printer Settings

Supported Printers

- Thermal Printer
- A4 Printer
- USB Printer
- Network Printer

---

Paper Size

```
58 mm

80 mm

A4
```

---

Printer Options

- Auto Print
- Print Preview
- Number of Copies
- Open Cash Drawer
- Silent Printing (Future)

---

# Order Settings

Options

```
Allow Negative Stock

Enable Discounts

Allow Item Notes

Merge Same Items

Require Customer Name

Auto Complete Orders
```

---

# Discount Settings

Types

```
Flat

Percentage
```

Maximum Discount

```
20%
```

Require Manager Approval

```
Yes / No
```

---

# Security Settings

Options

- Session Timeout
- Auto Logout
- Password Expiry
- Change Password
- Enable Two Factor Authentication (Future)

---

# Backup & Restore

Available Actions

```
Export Database

Import Database

Download Settings

Restore Settings

Factory Reset
```

---

# Application Settings

Language

```
English

Hindi

Bengali
```

---

Theme

```
Light

Dark

System
```

---

Date Format

```
DD/MM/YYYY

MM/DD/YYYY

YYYY-MM-DD
```

---

Time Format

```
12 Hour

24 Hour
```

---

# Notification Settings

Enable

- Order Notifications
- Low Stock Alerts
- Payment Notifications
- System Updates

---

# Database Schema

```javascript
const SettingsSchema = {
    restaurantName: String,
    ownerName: String,
    gstNumber: String,
    phone: String,
    email: String,
    website: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    logo: String,

    currency: {
        symbol: String,
        code: String
    },

    tax: {
        enabled: Boolean,
        percentage: Number,
        inclusive: Boolean
    },

    invoice: {
        prefix: String,
        nextNumber: Number
    },

    printer: {
        paperSize: String,
        autoPrint: Boolean,
        copies: Number
    },

    receipt: {
        header: String,
        footer: String,
        printLogo: Boolean
    },

    paymentMethods: [String],

    language: String,

    theme: String
}
```

---

# API Endpoints

## Get Settings

```
GET /api/settings
```

---

## Update Settings

```
PUT /api/settings
```

---

## Upload Logo

```
POST /api/settings/logo
```

---

## Export Settings

```
GET /api/settings/export
```

---

## Import Settings

```
POST /api/settings/import
```

---

# Validation Rules

- Restaurant name is required.
- GST number format must be valid.
- Tax percentage must be between 0 and 100.
- Phone number must be valid.
- Currency code cannot be empty.
- Invoice prefix cannot exceed 10 characters.
- Receipt footer maximum 500 characters.

---

# Error Messages

| Error | Message |
|--------|----------|
| Missing Restaurant Name | Restaurant name is required. |
| Invalid GST | Enter a valid GST number. |
| Invalid Tax | Tax percentage is invalid. |
| Invalid Phone | Enter a valid phone number. |

---

# Future Enhancements

- Multi-branch settings
- Multiple tax profiles
- Multiple printers
- Cloud backup
- SMS configuration
- Email configuration
- WhatsApp invoice sharing
- Barcode printer settings
- Kitchen printer mapping
- Automatic software updates
- Theme customization
- Audit logs for settings changes