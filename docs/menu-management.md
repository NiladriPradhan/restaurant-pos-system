# Menu Management

## Version

- Project: Restaurant POS
- Module: Menu Management
- Status: Draft
- Last Updated: 2026-08-04

---

# Purpose

The Menu Management module allows authorized users (Admin/Manager) to manage all food and beverage items available for sale.

This module is responsible for:

- Creating menu items
- Updating menu items
- Deleting menu items
- Organizing items into categories
- Setting prices
- Managing availability
- Uploading item images
- Searching and filtering items

The POS screen uses this data to display products that cashiers can sell.

---

# Business Goals

- Easy menu maintenance
- Fast POS loading
- Accurate pricing
- Prevent selling unavailable items
- Simple organization using categories

---

# User Roles

| Role | Permission |
|------|------------|
| Admin | Full Access |
| Manager | Full Access |
| Cashier | View Only |
| Kitchen | View Only |

---

# Features

## Create Item

Admin can create a new menu item.

Example:

```
Name: Chicken Burger

Category: Burger

Price: 150

GST: 5%

Available: Yes
```

---

## Update Item

Admin can edit:

- Name
- Category
- Price
- GST
- Description
- Availability
- Image

---

## Delete Item

Soft delete is recommended.

Instead of permanently deleting,

```
isDeleted = true
```

This prevents losing sales history.

---

## Enable / Disable Item

Unavailable items should not appear on the POS screen.

Example

```
Coffee

Available: No
```

Cashier cannot add it to the cart.

---

## Search

Search by

- Name
- Category
- SKU

Example

```
coffee
```

Results

```
Cold Coffee

Hot Coffee

Black Coffee
```

---

## Filter

Available filters

- Category
- Available
- Out of Stock
- Price Range

---

## Sort

Sort by

- Name
- Price
- Recently Added
- Best Selling

---

# Menu Item Fields

| Field | Required | Description |
|--------|----------|-------------|
| Name | Yes | Item name |
| SKU | Yes | Unique item code |
| Category | Yes | Menu category |
| Price | Yes | Selling price |
| Cost Price | Optional | Purchase cost |
| GST | Yes | Tax percentage |
| Description | No | Item description |
| Image | No | Item image |
| Preparation Time | Optional | Minutes |
| Available | Yes | Sale status |
| Display Order | Optional | UI ordering |

---

# Example Menu Item

```json
{
  "name": "Veg Burger",
  "sku": "BGR001",
  "category": "Burger",
  "price": 120,
  "costPrice": 65,
  "gst": 5,
  "description": "Fresh veg burger with cheese",
  "available": true,
  "displayOrder": 1
}
```

---

# Validation Rules

## Name

- Required
- Minimum 2 characters
- Maximum 80 characters

---

## SKU

- Required
- Unique
- Cannot be edited after creation (recommended)

Example

```
BGR001
```

---

## Price

- Required
- Greater than 0

Valid

```
120
```

Invalid

```
0

-50
```

---

## GST

Allowed values

```
0

5

12

18
```

---

## Category

Must exist in Category Collection.

---

# Image Rules

Supported formats

```
jpg

jpeg

png

webp
```

Maximum size

```
2 MB
```

Recommended

```
500 x 500
```

---

# MongoDB Schema

```javascript
{
    name: String,

    sku: String,

    category: ObjectId,

    description: String,

    image: String,

    sellingPrice: Number,

    costPrice: Number,

    gst: Number,

    available: Boolean,

    displayOrder: Number,

    isDeleted: Boolean,

    createdBy: ObjectId,

    updatedBy: ObjectId,

    createdAt: Date,

    updatedAt: Date
}
```

---

# Indexes

Create indexes on

```
sku

name

category

available
```

---

# API Endpoints

## Get All Menu Items

```
GET /api/menu
```

---

## Get Single Item

```
GET /api/menu/:id
```

---

## Create Item

```
POST /api/menu
```

---

## Update Item

```
PUT /api/menu/:id
```

---

## Delete Item

```
DELETE /api/menu/:id
```

---

## Toggle Availability

```
PATCH /api/menu/:id/availability
```

---

# Request Example

```json
{
  "name": "Chicken Pizza",
  "sku": "PIZ101",
  "categoryId": "68912afc4ef2",
  "sellingPrice": 350,
  "costPrice": 210,
  "gst": 5,
  "description": "Large chicken pizza",
  "available": true
}
```

---

# Response Example

```json
{
  "success": true,
  "message": "Menu item created successfully",
  "data": {
    "_id": "68912afc4ef2",
    "name": "Chicken Pizza"
  }
}
```

---

# UI Components

## Header

- Search
- Add Item Button

---

## Filters

- Category
- Availability
- Price Range

---

## Menu Table

Columns

```
Image

Name

SKU

Category

Price

GST

Available

Actions
```

---

## Actions

Each row

```
View

Edit

Delete

Enable

Disable
```

---

# POS Integration

Only items satisfying all of the following should appear on the POS screen:

```
available == true

isDeleted == false
```

---

# Business Rules

- SKU must be unique.
- Selling price cannot be negative.
- Deleted items are hidden but preserved for historical orders.
- Changing the price only affects future orders; existing orders retain the original sale price.
- Menu items cannot be sold when unavailable.
- A category cannot be deleted while menu items are assigned to it.

---

# Error Messages

Duplicate SKU

```
SKU already exists.
```

Invalid Price

```
Price must be greater than zero.
```

Category Missing

```
Category not found.
```

Item Not Found

```
Menu item does not exist.
```

---

# Future Enhancements

- Combo meals
- Multiple item variants (Small, Medium, Large)
- Multiple pricing based on dining type
- Barcode generation
- QR menu support
- Recipe mapping
- Inventory auto deduction
- Happy hour pricing
- Scheduled availability
- Multi-language menu
- Allergen information
- Nutritional facts
- Cloud image storage (AWS S3 / Cloudinary)

---

# Acceptance Criteria

- Admin can create, update, and delete menu items.
- Cashiers can view active items only.
- Disabled items cannot be added to new orders.
- Search and filters work correctly.
- Duplicate SKUs are prevented.
- Prices are validated before saving.
- Menu loads quickly and supports pagination for large datasets.