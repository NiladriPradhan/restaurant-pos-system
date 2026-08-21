# Inventory Management

## Version

1.0.0

---

# Purpose

The Inventory module is responsible for managing all restaurant stock and ingredients used to prepare menu items.

It helps the restaurant:

- Track available stock
- Reduce wastage
- Prevent selling unavailable items
- Generate purchase reports
- Monitor low-stock items
- Calculate inventory usage

---

# Objectives

- Maintain ingredient stock.
- Track stock movement.
- Prevent negative inventory.
- Support automatic stock deduction after each order.
- Generate inventory reports.

---

# Business Workflow

```text
Supplier
      │
      ▼
Purchase Ingredients
      │
      ▼
Stock Added
      │
      ▼
Inventory Updated
      │
      ▼
Customer Places Order
      │
      ▼
Menu Item Prepared
      │
      ▼
Ingredients Deducted
      │
      ▼
Remaining Stock Updated
      │
      ▼
Low Stock Alert (If Needed)
```

---

# Inventory Types

## Raw Materials

Ingredients used to prepare food.

Example

- Coffee Powder
- Milk
- Bread
- Cheese
- Chicken
- Rice
- Oil
- Tomato
- Onion
- Sugar

---

## Finished Products

Items that are directly sold.

Example

- Water Bottle
- Cold Drink
- Chocolate

---

## Packaging Materials

Items used for packing food.

Example

- Paper Cup
- Plastic Spoon
- Tissue
- Burger Box
- Pizza Box
- Carry Bag

---

# Inventory Module Features

- Add Ingredient
- Edit Ingredient
- Delete Ingredient
- Search Ingredient
- Filter by Category
- View Stock
- Stock In
- Stock Out
- Purchase History
- Stock Adjustment
- Low Stock Alert
- Inventory Reports

---

# Ingredient Information

Each ingredient should contain:

| Field | Description |
|--------|-------------|
| Name | Ingredient Name |
| SKU | Unique Code |
| Category | Inventory Category |
| Unit | kg, gm, litre, ml, pcs |
| Current Stock | Available Quantity |
| Minimum Stock | Alert Quantity |
| Purchase Price | Buying Cost |
| Supplier | Supplier Name |
| Status | Active / Inactive |

---

# Inventory Categories

- Dairy
- Vegetables
- Meat
- Bakery
- Coffee
- Beverages
- Packaging
- Spices
- Frozen Food
- Cleaning Items

---

# Measurement Units

Supported Units

- kg
- gm
- litre
- ml
- pcs
- packet
- bottle
- box

---

# Example Inventory

| Ingredient | Stock | Unit |
|------------|------:|------|
| Coffee Powder | 8 | kg |
| Milk | 25 | litre |
| Bread | 80 | pcs |
| Chicken | 15 | kg |
| Cheese | 12 | kg |
| Oil | 20 | litre |

---

# Stock In

Stock In increases inventory.

Example

Previous Stock

Coffee Powder = 10 kg

Purchased

5 kg

Updated Stock

15 kg

---

# Stock Out

Stock decreases after usage.

Example

Coffee sold

Recipe uses

20 gm

Inventory

15 kg

↓

14.98 kg

---

# Automatic Inventory Deduction

Every menu item should have a recipe.

Example

## Coffee Recipe

| Ingredient | Quantity |
|------------|----------|
| Coffee Powder | 20 gm |
| Milk | 150 ml |
| Sugar | 10 gm |

Customer orders

Coffee ×2

Inventory deducted

Coffee Powder

20 ×2 = 40 gm

Milk

150 ×2 = 300 ml

Sugar

10 ×2 = 20 gm

---

# Menu Recipe Mapping

Each menu item must be connected to ingredients.

Example

Burger

Uses

- Bun
- Chicken Patty
- Cheese
- Tomato
- Lettuce
- Sauce

Pizza

Uses

- Dough
- Cheese
- Sauce
- Chicken

---

# Low Stock Alert

System should automatically notify when stock becomes less than Minimum Stock.

Example

Milk

Current Stock

2 Litre

Minimum Stock

5 Litre

Status

Low Stock

Notification

"Milk stock is running low."

---

# Stock Adjustment

Managers can manually update stock.

Reasons

- Damage
- Expired
- Lost
- Returned
- Manual Correction

Every adjustment must be logged.

---

# Purchase Module

Purchase Details

- Purchase Number
- Supplier
- Purchase Date
- Invoice Number
- Items
- Quantity
- Unit Price
- Total Cost

---

# Supplier Management

Supplier Information

- Supplier Name
- Contact Person
- Phone
- Email
- Address
- GST Number

---

# Inventory Dashboard

Dashboard Cards

- Total Ingredients
- Available Stock
- Low Stock Items
- Out of Stock Items
- Today's Purchase
- Today's Usage

Charts

- Stock Usage
- Monthly Purchase
- Low Stock Trend
- Waste Report

---

# Inventory Transactions

Each stock movement should create a transaction.

Fields

- Transaction ID
- Ingredient
- Type
- Quantity
- Previous Stock
- Updated Stock
- Date
- User
- Reason

Types

- Purchase
- Sale
- Adjustment
- Waste
- Return

---

# Search & Filters

Search

- Ingredient Name
- SKU

Filters

- Category
- Low Stock
- Out of Stock
- Active
- Inactive

---

# Validation Rules

- Ingredient name is required.
- SKU must be unique.
- Quantity cannot be negative.
- Purchase price cannot be negative.
- Unit is mandatory.
- Minimum stock cannot be negative.

---

# Business Rules

1. Stock cannot become negative.
2. Deleted ingredients should be soft deleted.
3. Every stock update must create a transaction.
4. Only Admin and Manager can modify inventory.
5. Cashier cannot edit stock.
6. Inventory deduction happens only after successful payment.
7. Cancelled orders restore inventory automatically.
8. Refunds restore ingredient quantities when applicable.

---

# MongoDB Collections

## inventories

```json
{
  "_id": "ObjectId",
  "name": "Coffee Powder",
  "sku": "INV-001",
  "category": "Coffee",
  "unit": "kg",
  "currentStock": 15,
  "minimumStock": 5,
  "purchasePrice": 350,
  "supplier": "ABC Traders",
  "status": "active",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## inventory_transactions

```json
{
  "_id": "ObjectId",
  "ingredientId": "ObjectId",
  "type": "purchase",
  "quantity": 5,
  "previousStock": 10,
  "updatedStock": 15,
  "reason": "Purchase",
  "performedBy": "ObjectId",
  "createdAt": "Date"
}
```

---

# REST API

## Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/inventory | Get all ingredients |
| GET | /api/inventory/:id | Get ingredient |
| POST | /api/inventory | Add ingredient |
| PUT | /api/inventory/:id | Update ingredient |
| DELETE | /api/inventory/:id | Delete ingredient |

---

## Stock

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/inventory/stock-in | Add stock |
| POST | /api/inventory/stock-out | Remove stock |
| POST | /api/inventory/adjust | Manual adjustment |

---

## Suppliers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/suppliers | List suppliers |
| POST | /api/suppliers | Add supplier |
| PUT | /api/suppliers/:id | Update supplier |
| DELETE | /api/suppliers/:id | Delete supplier |

---

# Permissions

| Role | View | Create | Update | Delete |
|------|------|--------|--------|--------|
| Admin | ✅ | ✅ | ✅ | ✅ |
| Manager | ✅ | ✅ | ✅ | ❌ |
| Cashier | View Only | ❌ | ❌ | ❌ |
| Kitchen | View Only | ❌ | ❌ | ❌ |

---

# Future Enhancements

- Barcode scanner support
- QR code inventory tracking
- Expiry date management
- Batch and lot tracking
- Automatic purchase suggestions
- AI-based stock forecasting
- Multi-branch inventory
- Warehouse management
- Supplier performance analytics
- Mobile inventory management

---

# Summary

The Inventory module ensures accurate stock management by tracking ingredients, purchases, usage, adjustments, and supplier information. Integrated with menu recipes, it automatically deducts ingredients after successful orders, prevents stock shortages through alerts, and provides detailed transaction history and reporting for efficient restaurant operations.