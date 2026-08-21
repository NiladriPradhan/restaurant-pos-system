# Component List

**Project:** Restaurant POS System  
**Tech Stack:** MERN (MongoDB, Express.js, React.js, Node.js)  
**Frontend:** React + TypeScript + Vite + Tailwind CSS  
**Version:** 1.0

---

# Purpose

This document lists all React components used in the Restaurant POS application.

Each component should have a single responsibility and be reusable whenever possible.

---

# Component Organization

```
components/
│
├── common/
├── layout/
├── ui/
├── auth/
├── dashboard/
├── pos/
├── menu/
├── category/
├── customer/
├── order/
├── payment/
├── report/
├── inventory/
├── settings/
└── profile/
```

---

# Common Components

## Button

### Purpose

Reusable button component.

### Props

```ts
variant
size
loading
disabled
onClick
children
```

---

## Input

### Purpose

Reusable text input.

### Features

- Label
- Placeholder
- Validation
- Error Message
- Icon Support

---

## Select

Dropdown component.

---

## Textarea

Multi-line text input.

---

## Checkbox

Reusable checkbox.

---

## RadioGroup

Radio button group.

---

## Switch

ON/OFF toggle.

---

## Badge

Status indicator.

Example

```
Available

Out of Stock

Paid

Pending
```

---

## Avatar

Display user image.

---

## Loader

Loading spinner.

---

## EmptyState

Display when data is empty.

---

## SearchInput

Search bar.

---

## Pagination

Pagination component.

---

## Modal

Reusable popup.

Used for

- Delete confirmation
- Payment
- Add Customer

---

## Drawer

Slide panel.

---

## Tooltip

Hover information.

---

## Breadcrumb

Navigation helper.

---

## Toast

Success/Error notification.

---

# Layout Components

## Sidebar

Contains

- Dashboard
- POS
- Orders
- Customers
- Reports
- Inventory
- Settings

---

## Header

Contains

Restaurant Logo

Current User

Notifications

Logout

---

## Footer

Application footer.

---

## PageContainer

Provides page spacing.

---

## ContentWrapper

Main content wrapper.

---

# Authentication Components

## LoginForm

Fields

- Email
- Password

Buttons

- Login

---

## ProtectedRoute

Checks authentication.

---

## PermissionGuard

Checks user role.

---

# Dashboard Components

## DashboardCard

Shows

- Today's Sales
- Orders
- Revenue

---

## SalesChart

Sales graph.

---

## RevenueCard

Today's revenue.

---

## PopularItems

Top-selling items.

---

## RecentOrders

Latest orders.

---

## DashboardStats

Statistics cards.

---

# POS Components

## POSLayout

Main POS page layout.

Contains

```
Categories

Menu

Cart

Payment
```

---

## CategorySidebar

List of categories.

Example

```
Coffee

Burger

Pizza

Drinks
```

---

## MenuGrid

Displays menu items.

---

## MenuCard

Displays

- Image
- Name
- Price
- Available

---

## SearchMenu

Search food.

---

## Cart

Shopping cart.

Contains

```
Items

Quantity

Total

Checkout
```

---

## CartItem

Single item inside cart.

Buttons

```
+

-

Delete
```

---

## QuantitySelector

Increase/Decrease quantity.

---

## CartSummary

Displays

```
Subtotal

Discount

Tax

Grand Total
```

---

## DiscountInput

Apply discount.

---

## TaxSummary

Tax calculation.

---

## CheckoutButton

Proceed to payment.

---

# Payment Components

## PaymentModal

Choose payment.

Options

```
Cash

UPI

Card

Split Payment
```

---

## CashPayment

Cash payment screen.

---

## CardPayment

Card payment.

---

## UPIPayment

UPI payment.

---

## SplitPayment

Multiple payment methods.

---

## ReceiptPreview

Preview before print.

---

## PrintReceipt

Trigger printer.

---

# Menu Components

## MenuTable

Displays menu items.

---

## AddMenuForm

Add menu item.

---

## EditMenuForm

Edit menu.

---

## DeleteMenuDialog

Delete confirmation.

---

## MenuImageUpload

Upload food image.

---

# Category Components

## CategoryTable

Category list.

---

## AddCategoryForm

Create category.

---

## EditCategoryForm

Update category.

---

## DeleteCategoryDialog

Delete category.

---

# Customer Components

## CustomerTable

Customer list.

---

## CustomerCard

Customer information.

---

## AddCustomerForm

Add customer.

---

## CustomerSearch

Search customer.

---

# Order Components

## OrderTable

Order history.

---

## OrderCard

Displays

- Order Number
- Customer
- Status
- Total

---

## OrderStatusBadge

Status

```
Pending

Preparing

Ready

Completed

Cancelled
```

---

## OrderDetails

Complete order information.

---

## OrderFilter

Filter orders.

---

# Inventory Components

## InventoryTable

Inventory list.

---

## InventoryCard

Ingredient information.

---

## StockUpdateForm

Update stock.

---

## LowStockAlert

Warn low inventory.

---

# Report Components

## ReportFilter

Choose

- Daily
- Weekly
- Monthly

---

## SalesReport

Sales report.

---

## RevenueReport

Revenue details.

---

## ExpenseReport

Expense report.

---

## ExportReport

Export

- PDF
- Excel
- CSV

---

# Settings Components

## RestaurantInfoForm

Restaurant details.

---

## TaxSettings

Manage taxes.

---

## PrinterSettings

Printer configuration.

---

## ThemeSettings

Light/Dark mode.

---

## CurrencySettings

Currency selection.

---

# Profile Components

## ProfileCard

User profile.

---

## ChangePasswordForm

Password update.

---

## UpdateProfileForm

Edit profile.

---

# Shared UI Components

## Table

Reusable table.

---

## Card

Reusable card.

---

## Dialog

Reusable dialog.

---

## Tabs

Reusable tabs.

---

## Accordion

Reusable accordion.

---

## Skeleton

Loading placeholder.

---

## DataTable

Advanced table.

Supports

- Sorting
- Pagination
- Filtering
- Search

---

# Receipt Components

## ReceiptHeader

Restaurant information.

---

## ReceiptItems

Ordered items.

---

## ReceiptSummary

Subtotal

Tax

Discount

Total

---

## ReceiptFooter

Footer message.

Example

```
Thank You

Visit Again
```

---

# Error Components

## ErrorPage

Generic error page.

---

## NotFound

404 page.

---

## Unauthorized

403 page.

---

## ServerError

500 page.

---

# Future Components

- Kitchen Display Screen
- QR Menu
- Table Reservation
- Loyalty Points
- Coupon Management
- Barcode Scanner
- Multi-Branch Switcher
- Offline Sync Indicator
- Real-time Order Notifications
- Kitchen Order Queue
- Waiter Dashboard
- Delivery Dashboard

---

# Component Design Principles

- Single Responsibility Principle (SRP)
- Reusable across multiple pages
- Strongly typed with TypeScript
- Controlled components for forms
- Accessible (ARIA where applicable)
- Responsive design
- Lazy-loaded when appropriate
- Consistent naming conventions
- Minimal prop drilling (use Context or state management where needed)

---

# Estimated Component Count

| Module | Approx. Components |
|---------|-------------------:|
| Common | 15 |
| Layout | 4 |
| Authentication | 3 |
| Dashboard | 6 |
| POS | 10 |
| Payment | 6 |
| Menu | 5 |
| Category | 4 |
| Customer | 4 |
| Orders | 4 |
| Inventory | 4 |
| Reports | 4 |
| Settings | 5 |
| Profile | 3 |
| Receipt | 4 |
| Error Pages | 4 |
| **Total** | **≈85 Components** |

---

# Naming Convention

- Component names use **PascalCase** (`MenuCard`, `OrderTable`).
- Files match component names (`MenuCard.tsx`).
- One primary component per file.
- Keep components small and focused.
- Extract reusable logic into custom hooks when appropriate.