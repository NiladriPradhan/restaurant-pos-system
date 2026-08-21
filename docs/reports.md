# Reports Module

## Version

1.0.0

---

# Purpose

The Reports module provides restaurant owners and managers with insights into sales, orders, payments, products, customers, and staff performance.

Reports help answer questions like:

- How much did we earn today?
- Which menu item sells the most?
- Which cashier generated the highest sales?
- What payment methods are most used?
- How many orders were cancelled?
- Which products need restocking?

---

# Objectives

- Monitor daily business performance
- Track revenue
- Analyze sales trends
- Identify best-selling products
- Improve inventory planning
- Evaluate employee performance
- Export reports

---

# Access Control

| Role | Permission |
|------|------------|
| Admin | Full Access |
| Manager | Full Access |
| Cashier | View Own Sales Only |
| Kitchen | No Access |

---

# Report Dashboard

The dashboard should display quick summary cards.

## Summary Cards

- Total Sales
- Total Orders
- Completed Orders
- Cancelled Orders
- Average Order Value
- Total Customers
- Cash Payments
- Card Payments
- UPI Payments

Example

```
Today's Sales

₹18,450
```

---

# Sales Reports

## Daily Sales

Displays sales for the selected day.

Example

| Date | Orders | Revenue |
|------|--------|----------|
| 05-08-2026 | 145 | ₹32,450 |

---

## Weekly Sales

| Week | Revenue |
|------|----------|
| Week 1 | ₹2,35,000 |

---

## Monthly Sales

| Month | Revenue |
|--------|----------|
| August | ₹8,40,000 |

---

## Yearly Sales

| Year | Revenue |
|------|----------|
| 2026 | ₹95,00,000 |

---

# Order Reports

Displays order statistics.

## Information

- Total Orders
- Completed
- Pending
- Preparing
- Ready
- Served
- Cancelled

Example

```
Orders

Completed : 120

Pending : 8

Cancelled : 4
```

---

# Revenue Report

Displays income generated during selected period.

Fields

- Gross Revenue
- Discount
- Tax
- Net Revenue

Example

```
Gross Revenue

₹45,000

Discount

₹2,000

GST

₹2,150

Net Revenue

₹45,150
```

---

# Product Sales Report

Shows best-selling menu items.

| Item | Qty Sold | Revenue |
|------|----------|----------|
| Burger | 420 | ₹50,400 |
| Coffee | 800 | ₹64,000 |
| Pizza | 210 | ₹63,000 |

---

# Category Report

Sales grouped by category.

Example

| Category | Revenue |
|-----------|----------|
| Coffee | ₹50,000 |
| Burger | ₹82,000 |
| Pizza | ₹95,000 |
| Dessert | ₹28,000 |

---

# Payment Report

Shows payment method usage.

| Method | Transactions | Amount |
|---------|-------------|----------|
| Cash | 85 | ₹18,000 |
| UPI | 145 | ₹42,000 |
| Card | 36 | ₹13,000 |

---

# Cashier Report

Shows performance of each cashier.

| Cashier | Orders | Sales |
|----------|--------|--------|
| John | 80 | ₹25,000 |
| Alice | 72 | ₹21,500 |

---

# Customer Report

Displays customer statistics.

Fields

- Total Customers
- New Customers
- Returning Customers
- Loyalty Members

---

# Discount Report

Shows discounts applied.

| Discount Name | Uses | Amount |
|--------------|------|----------|
| Festival Offer | 45 | ₹2,800 |
| Staff Discount | 18 | ₹900 |

---

# Tax Report

Shows GST collected.

Fields

- Taxable Amount
- GST Collected
- GST Percentage

Example

```
GST Collected

₹12,500
```

---

# Inventory Consumption Report

Displays ingredients used.

Example

| Ingredient | Used |
|-------------|------|
| Coffee Beans | 12 kg |
| Cheese | 18 kg |
| Bread | 250 pcs |

---

# Low Stock Report

Shows inventory below minimum threshold.

| Item | Current Stock | Minimum |
|------|---------------|----------|
| Cheese | 2 kg | 5 kg |
| Milk | 5 L | 10 L |

---

# Refund Report

Displays refunded orders.

Fields

- Bill Number
- Customer
- Amount
- Reason
- Date

---

# Cancelled Orders Report

Displays cancelled orders.

Fields

- Bill Number
- Cashier
- Reason
- Amount

---

# Peak Hours Report

Displays busiest hours.

Example

| Time | Orders |
|------|--------|
| 12 PM - 1 PM | 48 |
| 7 PM - 8 PM | 62 |

---

# Top Selling Items

Shows most ordered menu items.

Example

| Rank | Item | Sold |
|------|------|------|
| 1 | Coffee | 1200 |
| 2 | Burger | 980 |
| 3 | Pizza | 650 |

---

# Least Selling Items

Shows slow-moving products.

Example

| Item | Sold |
|------|------|
| Brownie | 8 |
| Pasta | 15 |

---

# Average Order Value

Formula

```
Average Order Value =

Total Sales / Total Orders
```

Example

```
₹245
```

---

# Sales Trend

Displays sales over time.

Options

- Daily
- Weekly
- Monthly
- Yearly

---

# Report Filters

Reports should support filtering by:

- Date Range
- Cashier
- Payment Method
- Customer
- Category
- Menu Item
- Order Status

---

# Export Options

Users can export reports as:

- PDF
- Excel (.xlsx)
- CSV

---

# Printing

Reports should support printing.

Print button

```
Print Report
```

---

# Backend API

## Sales

```
GET /api/reports/sales
```

Query Parameters

```
startDate

endDate

type=daily|weekly|monthly|yearly
```

---

## Orders

```
GET /api/reports/orders
```

---

## Products

```
GET /api/reports/products
```

---

## Customers

```
GET /api/reports/customers
```

---

## Inventory

```
GET /api/reports/inventory
```

---

## Payments

```
GET /api/reports/payments
```

---

# MongoDB Collections Used

- orders
- payments
- menuitems
- customers
- users
- inventory
- expenses

---

# Performance Requirements

- Report generation under 3 seconds for one year of data.
- Use MongoDB aggregation pipelines for calculations.
- Paginate large datasets.
- Cache frequently accessed summary reports.
- Index fields such as `createdAt`, `status`, `paymentMethod`, `cashierId`, and `menuItemId`.

---

# Future Enhancements

- Interactive charts (Bar, Line, Pie)
- Scheduled email reports
- Multi-branch analytics
- Profit & Loss statement
- Expense tracking
- AI-powered sales forecasting
- Customer purchasing trends
- Inventory prediction
- Real-time dashboard updates with Socket.IO

---

# Success Criteria

The Reports module should enable restaurant owners and managers to:

- Monitor business performance in real time.
- Identify sales trends and peak hours.
- Track cashier and payment performance.
- Analyze product popularity.
- Make informed inventory and business decisions.
- Export and print professional reports.