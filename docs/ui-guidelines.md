# UI Guidelines

> Project: Restaurant POS System
> Version: 1.0
> Tech Stack: React + TypeScript + Tailwind CSS + MERN

---

# Purpose

This document defines the UI/UX standards for the Restaurant POS application.

The main goal is:

- Fast order creation
- Easy learning for new cashiers
- Minimal clicks
- Large touch-friendly controls
- Clean professional interface
- Responsive layout
- Consistent design

---

# Design Principles

The UI should be:

- Fast
- Simple
- Minimal
- Accessible
- Responsive
- Keyboard Friendly
- Easy to understand

A cashier should be able to create an order in under **30 seconds**.

---

# Design Style

Theme:

Modern POS Dashboard

Characteristics:

- Flat Design
- Rounded Corners
- Soft Shadows
- Minimal Borders
- Large Buttons
- Large Text
- High Contrast

---

# Color Palette

Primary

```
#2563EB
Blue
```

Success

```
#16A34A
Green
```

Danger

```
#DC2626
Red
```

Warning

```
#F59E0B
Orange
```

Background

```
#F8FAFC
```

Card Background

```
#FFFFFF
```

Border

```
#E5E7EB
```

Text

Primary

```
#111827
```

Secondary

```
#6B7280
```

---

# Typography

Font

```
Inter
```

Fallback

```
sans-serif
```

Font Sizes

| Element | Size |
|----------|------|
| Heading 1 | 32px |
| Heading 2 | 24px |
| Heading 3 | 20px |
| Normal Text | 16px |
| Small Text | 14px |
| Caption | 12px |

---

# Spacing

Use 8px spacing system.

```
4
8
12
16
24
32
48
64
```

Never use random spacing.

---

# Border Radius

Small

```
6px
```

Medium

```
10px
```

Large

```
16px
```

Cards

```
12px
```

Buttons

```
10px
```

---

# Shadows

Cards

```
shadow-sm
```

Dropdown

```
shadow-md
```

Modal

```
shadow-lg
```

Avoid excessive shadows.

---

# Layout

Main Layout

```
------------------------------------------

Sidebar

Header

Content

------------------------------------------
```

Desktop

```
Sidebar Width

260px
```

Content

```
Remaining Width
```

---

# Header

Contains

- Restaurant Logo
- Search
- User
- Notifications
- Current Time

Height

```
64px
```

---

# Sidebar

Contains

Dashboard

POS

Orders

Customers

Menu

Categories

Inventory

Reports

Settings

Logout

---

# Navigation Rules

Current page must be highlighted.

Hover effect should be visible.

Collapsed sidebar supported.

---

# Cards

Every statistics item should use cards.

Example

```
Today's Sales

₹15,200
```

Card Components

- Title
- Value
- Icon

---

# Buttons

Primary

Blue

Secondary

Gray

Success

Green

Danger

Red

Button Height

```
44px
```

Minimum Width

```
120px
```

Rounded

```
10px
```

---

# Input Fields

Height

```
44px
```

Placeholder

Gray

Focused

Blue Border

Disabled

Gray Background

---

# Search Box

Used in

- Menu
- Customers
- Orders

Features

- Clear Button
- Instant Search
- Keyboard Shortcut

---

# Tables

Use

- Zebra Rows
- Sticky Header
- Pagination
- Sorting
- Search

Columns Example

```
Bill No

Customer

Amount

Status

Date

Actions
```

---

# Forms

Labels always above input.

Required fields show *

Validation message below input.

Save button at bottom-right.

Cancel button left of Save.

---

# Modal

Use for

- Delete Confirmation
- Add Customer
- Payment
- Discount

Modal Width

```
600px
```

Rounded

```
16px
```

---

# Toast Notifications

Success

Green

Error

Red

Warning

Orange

Auto close

```
3 seconds
```

---

# Loading State

Use

- Spinner
- Skeleton Loader

Never leave blank screens.

---

# Empty State

Example

```
No Orders Found

Create Your First Order
```

Should include

- Illustration
- Message
- Action Button

---

# Icons

Use

Lucide React

Rules

Only one icon style throughout application.

---

# POS Screen

This is the most important screen.

Layout

```
--------------------------------------------------

Categories

--------------------------------------------------

Products Grid

--------------------------------------------------

Cart

--------------------------------------------------

Payment

--------------------------------------------------
```

---

# Product Card

Contains

Image

Name

Price

Availability

Example

```
Coffee

₹80
```

Clicking adds item to cart.

---

# Category Buttons

Large

Rounded

Scrollable

Example

```
Coffee

Pizza

Burger

Drinks

Dessert
```

---

# Cart Design

Each row contains

Item

Quantity

Price

Delete Button

Quantity Controls

```
-

2

+
```

---

# Cart Summary

Display

Subtotal

Discount

Tax

Grand Total

Large font for total amount.

---

# Payment Section

Buttons

Cash

Card

UPI

Split

Print

Complete Order

Complete Order button must be highlighted.

---

# Receipt Preview

Show

Restaurant Name

Bill Number

Date

Cashier

Items

Total

Payment Method

Print Button

---

# Dashboard

Cards

Today's Sales

Orders

Customers

Revenue

Top Selling Item

Charts

Sales Trend

Weekly Revenue

Popular Menu

---

# Charts

Use

Recharts

Charts

- Bar
- Line
- Pie

Avoid 3D charts.

---

# Responsive Design

Desktop

1920px

Laptop

1366px

Tablet

768px

Mobile

Only basic support required.

Primary optimization is desktop POS usage.

---

# Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl + F | Search |
| Ctrl + N | New Order |
| Ctrl + P | Print Bill |
| Ctrl + S | Save Order |
| Esc | Close Modal |
| Delete | Remove Item |

---

# Accessibility

Support

- Keyboard Navigation
- Focus Indicators
- High Contrast
- Screen Readers (basic)

Minimum font size

```
14px
```

---

# Animation

Use subtle animations.

Duration

```
150ms–250ms
```

Examples

- Hover
- Button Press
- Modal Open
- Drawer Slide

Avoid excessive animation.

---

# Error Screens

404

500

Network Error

Should include

- Illustration
- Friendly Message
- Retry Button

---

# Dark Mode

Future Feature

Current Version

Light Mode Only

---

# UI Libraries

Recommended

- Tailwind CSS
- shadcn/ui
- Lucide React
- React Hook Form
- React Hot Toast
- Recharts
- Framer Motion

---

# UI Development Rules

- Keep layouts consistent across all pages.
- Use reusable components instead of duplicating UI.
- Ensure interactive elements have hover and focus states.
- Avoid horizontal scrolling on desktop.
- Prioritize fast order entry over decorative design.
- Confirm destructive actions (delete, cancel order) before execution.
- Display clear loading, success, and error feedback for every user action.

---

# Conclusion

The Restaurant POS UI must prioritize **speed, simplicity, and reliability**. Every design decision should reduce the time required for a cashier to create orders, process payments, and print receipts while maintaining a clean and professional interface suitable for daily restaurant operations.