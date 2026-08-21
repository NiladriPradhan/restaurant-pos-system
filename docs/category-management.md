# Category Management

## Module Overview

The Category Management module allows the administrator or manager to organize menu items into logical groups such as Coffee, Burger, Pizza, Drinks, Desserts, etc.

Categories improve the user experience by making it easier for cashiers to quickly locate menu items while creating customer orders.

---

# Objectives

- Organize menu items into groups
- Speed up item selection in POS
- Reduce search time
- Improve menu maintainability
- Enable filtering in the POS screen

---

# User Roles

| Role | Permission |
|------|------------|
| Admin | Full Access |
| Manager | Full Access |
| Cashier | View Only |
| Kitchen | No Access |

---

# Features

- Create Category
- View Categories
- Search Category
- Edit Category
- Delete Category
- Activate/Deactivate Category
- Sort Categories
- Display Categories in POS

---

# Example Categories

| Category |
|-----------|
| Coffee |
| Tea |
| Burger |
| Pizza |
| Sandwich |
| Chinese |
| Drinks |
| Dessert |
| Ice Cream |
| Combo Meals |

---

# Category Information

Each category contains the following information.

| Field | Required | Description |
|---------|----------|-------------|
| Name | Yes | Category Name |
| Description | No | Additional Details |
| Image | No | Category Icon/Image |
| Display Order | Yes | Order shown in POS |
| Status | Yes | Active / Inactive |
| Created By | Yes | User ID |
| Created At | Auto | Creation Time |
| Updated At | Auto | Last Updated |

---

# Business Rules

## Rule 1

Category name must be unique.

Example

✔ Coffee

✘ Coffee (Duplicate)

---

## Rule 2

Category cannot be empty.

---

## Rule 3

Inactive categories should not appear on the POS screen.

---

## Rule 4

Deleting a category is not allowed if menu items are assigned to it.

Instead show

```
Cannot delete category.

Category contains menu items.

Move or delete menu items first.
```

---

## Rule 5

Categories should appear according to Display Order.

Example

1 Coffee

2 Tea

3 Burger

4 Pizza

---

# Category Workflow

```
Admin Login
      │
      ▼
Open Category Page
      │
      ▼
Add New Category
      │
      ▼
Validate Data
      │
      ▼
Save Database
      │
      ▼
Available in POS
```

---

# Create Category

Input Fields

| Field | Type |
|--------|------|
| Name | Text |
| Description | Textarea |
| Image | Upload |
| Display Order | Number |
| Status | Toggle |

Buttons

```
Save

Reset

Cancel
```

---

# Edit Category

Admin can edit

- Name
- Description
- Image
- Display Order
- Status

Cannot edit

- Created Date
- Created By

---

# Delete Category

Before deleting

System checks

```
Is category used by menu item?
```

If YES

```
Stop deletion
```

If NO

```
Delete successfully
```

---

# Search

Search by

- Category Name

Example

```
Search

cof

Result

Coffee
```

---

# Filter

Filter by

- Active
- Inactive
- All

---

# Sorting

Sort by

- Name A-Z
- Name Z-A
- Latest
- Oldest
- Display Order

---

# Pagination

Default

```
10 Categories Per Page
```

Options

```
10

25

50

100
```

---

# Validation

## Name

Minimum

```
2 Characters
```

Maximum

```
50 Characters
```

---

Description

Maximum

```
250 Characters
```

---

Image

Allowed

```
jpg

jpeg

png

webp
```

Maximum Size

```
2 MB
```

---

# MongoDB Schema

```javascript
{
    name: String,

    slug: String,

    description: String,

    image: String,

    displayOrder: Number,

    status: "ACTIVE",

    createdBy: ObjectId,

    createdAt: Date,

    updatedAt: Date
}
```

---

# API Endpoints

## Get Categories

```
GET

/api/categories
```

---

## Get Single Category

```
GET

/api/categories/:id
```

---

## Create Category

```
POST

/api/categories
```

Request

```json
{
    "name":"Coffee",
    "description":"Coffee Items",
    "displayOrder":1
}
```

---

## Update Category

```
PUT

/api/categories/:id
```

---

## Delete Category

```
DELETE

/api/categories/:id
```

---

## Change Status

```
PATCH

/api/categories/:id/status
```

---

# Success Response

```json
{
    "success": true,
    "message": "Category created successfully"
}
```

---

# Error Response

```json
{
    "success": false,
    "message": "Category already exists"
}
```

---

# UI Components

```
Category Table

Create Category Modal

Edit Category Modal

Delete Confirmation Dialog

Search Box

Status Toggle

Pagination

Filter Dropdown

Sort Dropdown
```

---

# POS Integration

The POS screen should automatically load all **active** categories.

Example

```
Coffee

Tea

Burger

Pizza

Dessert
```

Selecting a category filters the menu items.

Example

```
Coffee

↓

Espresso

Americano

Cappuccino

Latte
```

---

# Edge Cases

- Duplicate category names
- Empty category name
- Very long category name
- Category with no menu items
- Delete category linked to menu items
- Invalid image upload
- Unauthorized user access
- Network failure during save
- Simultaneous edits by multiple admins

---

# Future Enhancements

- Category icons
- Category color themes
- Drag-and-drop category ordering
- Parent and child categories
- Multi-language category names
- Category availability by branch
- Category-specific tax settings

---

# Acceptance Criteria

- Admin and Manager can create categories.
- Category names are unique.
- Cashier can view categories but cannot modify them.
- Inactive categories are hidden from the POS.
- Categories are displayed according to Display Order.
- Categories linked to menu items cannot be deleted.
- Search, filter, sort, and pagination work correctly.
- All CRUD operations are logged for auditing.