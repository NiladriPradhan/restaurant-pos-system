# Dashboard Module

## Version

1.0.0

---

# Purpose

The Dashboard is the first screen shown after a user logs in. It provides a quick overview of restaurant operations, including today's sales, orders, revenue, inventory alerts, and other key metrics.

The dashboard should help the restaurant owner, manager, or cashier understand the current business status without opening multiple pages.

---

# Objectives

- Display real-time business statistics
- Monitor restaurant performance
- View recent orders
- Track sales
- Monitor low-stock inventory
- Access quick actions

---

# User Roles

| Role | Access |
|------|---------|
| Admin | Full Access |
| Manager | Full Access |
| Cashier | Limited Dashboard |
| Kitchen Staff | Kitchen Dashboard Only |

---

# Dashboard Layout

```
---------------------------------------------------------
 Header
---------------------------------------------------------

Sidebar        |   Dashboard

               +----------------------------+
               | Today's Sales              |
               +----------------------------+

               +----------------------------+
               | Today's Orders             |
               +----------------------------+

               +----------------------------+
               | Completed Orders           |
               +----------------------------+

               +----------------------------+
               | Pending Orders             |
               +----------------------------+

---------------------------------------------------------

Sales Chart

---------------------------------------------------------

Top Selling Items

---------------------------------------------------------

Recent Orders

---------------------------------------------------------

Inventory Alert

---------------------------------------------------------
```

---

# Dashboard Widgets

## 1. Today's Sales

### Description

Displays the total revenue generated today.

### Data

```
Today's Sales

₹ 15,430
```

### Formula

```
SUM(order.total)

WHERE

createdAt = Today

status = Completed
```

---

## 2. Today's Orders

Displays total number of orders created today.

Example

```
Today's Orders

52
```

---

## 3. Pending Orders

Shows orders waiting for preparation or payment.

Example

```
Pending Orders

6
```

---

## 4. Completed Orders

Shows successfully completed orders.

Example

```
Completed Orders

46
```

---

## 5. Cancelled Orders

Displays cancelled orders.

Example

```
Cancelled Orders

2
```

---

## 6. Average Order Value

Formula

```
Total Sales

÷

Completed Orders
```

Example

```
₹296.50
```

---

## 7. Customers Served

Displays today's customer count.

Example

```
Today's Customers

49
```

---

## 8. Active Cashiers

Displays currently logged-in cashiers.

Example

```
3 Cashiers Online
```

---

# Sales Graph

Displays sales throughout the day.

Example

```
9 AM      ₹1200

10 AM     ₹1900

11 AM     ₹2500

12 PM     ₹3500

1 PM      ₹4200

...
```

Possible chart types

- Line Chart
- Area Chart
- Bar Chart

---

# Order Status Distribution

Displays percentage of

- Pending
- Preparing
- Ready
- Served
- Completed
- Cancelled

Example

```
Pending       5%

Preparing     10%

Ready         8%

Completed     72%

Cancelled     5%
```

---

# Top Selling Items

Displays best-selling menu items.

Example

| Item | Quantity |
|------|----------|
| Coffee | 45 |
| Burger | 39 |
| Pizza | 24 |
| Sandwich | 19 |
| Cold Coffee | 16 |

---

# Recent Orders

Displays the latest orders.

| Bill | Customer | Amount | Status |
|------|----------|---------|--------|
| 1051 | Walk-in | ₹220 | Completed |
| 1052 | Amit | ₹540 | Preparing |
| 1053 | Walk-in | ₹180 | Pending |

Actions

- View
- Print
- Cancel (if permitted)

---

# Payment Summary

Displays payment methods used today.

Example

| Payment | Amount |
|----------|---------|
| Cash | ₹5,300 |
| UPI | ₹7,900 |
| Card | ₹2,230 |

---

# Inventory Alerts

Displays items with low stock.

Example

| Item | Remaining |
|------|------------|
| Milk | 3 L |
| Coffee Beans | 2 Kg |
| Bread | 10 Pieces |

Rules

If stock < Minimum Stock

Show alert

---

# Low Stock Notification

Example

```
⚠ Coffee Beans are running low.

Remaining:

2 Kg
```

---

# Revenue Summary

Displays

Today

Yesterday

This Week

This Month

Example

```
Today

₹15,430

Yesterday

₹13,210

Week

₹89,250

Month

₹3,24,500
```

---

# Quick Actions

Buttons

- New Order
- View Orders
- Add Menu Item
- Add Customer
- Print Reports

---

# Business Insights

Examples

```
Highest Selling Item

Coffee
```

```
Peak Business Hour

1 PM - 2 PM
```

```
Most Used Payment

UPI
```

---

# Dashboard Filters

Available Filters

- Today
- Yesterday
- Last 7 Days
- Last 30 Days
- Custom Date

---

# Refresh Strategy

Dashboard automatically refreshes every

```
30 seconds
```

Manual Refresh button available.

---

# Backend API

## Dashboard Summary

```
GET /api/dashboard/summary
```

Response

```json
{
  "todaySales": 15430,
  "todayOrders": 52,
  "completedOrders": 46,
  "pendingOrders": 6,
  "cancelledOrders": 2,
  "customers": 49,
  "averageOrderValue": 296.5
}
```

---

## Sales Graph

```
GET /api/dashboard/sales-chart
```

---

## Top Selling Items

```
GET /api/dashboard/top-items
```

---

## Recent Orders

```
GET /api/dashboard/recent-orders
```

---

## Inventory Alerts

```
GET /api/dashboard/inventory-alerts
```

---

# Database Collections Used

- users
- orders
- orderItems
- menuItems
- inventory
- customers
- payments

---

# Permissions

| Action | Admin | Manager | Cashier | Kitchen |
|---------|:----:|:-------:|:-------:|:-------:|
| View Dashboard | ✅ | ✅ | ✅ | ✅ |
| Sales Summary | ✅ | ✅ | ✅ | ❌ |
| Revenue | ✅ | ✅ | ❌ | ❌ |
| Inventory Alerts | ✅ | ✅ | ❌ | ❌ |
| Reports | ✅ | ✅ | ❌ | ❌ |

---

# Error Handling

If dashboard data cannot be loaded

Display

```
Unable to load dashboard data.

Please refresh.
```

---

# Performance Requirements

- Initial load under 2 seconds
- API response under 500 ms
- Lazy-load charts after summary cards
- Cache dashboard summary for 30 seconds

---

# Future Enhancements

- Live dashboard using Socket.IO
- Multi-branch dashboard
- Weather-based sales prediction
- AI sales forecasting
- Profit and loss analytics
- Employee performance metrics
- Customer visit trends
- Export dashboard as PDF
- Custom dashboard widgets