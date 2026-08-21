# API Response Format

Version: 1.0

---

# Purpose

This document defines the standard API response format for the Restaurant POS application.

All backend endpoints must follow the same response structure to ensure consistency, simplify frontend development, and make debugging easier.

---

# Response Principles

- Always return JSON.
- Use appropriate HTTP status codes.
- Keep response objects consistent.
- Never expose passwords or sensitive data.
- Include meaningful error messages.
- Include metadata when required.

---

# Standard Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {},
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Standard Error Response

```json
{
  "success": false,
  "message": "Something went wrong.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Response Object

| Field | Type | Required | Description |
|--------|------|----------|-------------|
| success | Boolean | Yes | Indicates request status |
| message | String | Yes | Human-readable message |
| data | Object / Array / Null | Success only | Requested data |
| errors | Array | Error only | Validation or server errors |
| timestamp | String | Yes | ISO timestamp |

---

# HTTP Status Codes

| Code | Meaning |
|------|----------|
|200|Success|
|201|Created|
|204|No Content|
|400|Bad Request|
|401|Unauthorized|
|403|Forbidden|
|404|Not Found|
|409|Conflict|
|422|Validation Error|
|500|Internal Server Error|

---

# Authentication Responses

## Login Success

HTTP 200

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "_id": "66ab123456",
      "name": "John",
      "email": "john@example.com",
      "role": "cashier"
    },
    "accessToken": "<JWT_TOKEN>"
  },
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

## Login Failed

HTTP 401

```json
{
  "success": false,
  "message": "Invalid email or password.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Validation Error

HTTP 422

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "price",
      "message": "Price is required."
    },
    {
      "field": "category",
      "message": "Category is required."
    }
  ],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Unauthorized

HTTP 401

```json
{
  "success": false,
  "message": "Authentication required.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Forbidden

HTTP 403

```json
{
  "success": false,
  "message": "You do not have permission to perform this action.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Not Found

HTTP 404

```json
{
  "success": false,
  "message": "Menu item not found.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Duplicate Resource

HTTP 409

```json
{
  "success": false,
  "message": "Category already exists.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Internal Server Error

HTTP 500

```json
{
  "success": false,
  "message": "Internal server error.",
  "errors": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Pagination Response

```json
{
  "success": true,
  "message": "Orders fetched successfully.",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrevious": false
    }
  },
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Order Response Example

```json
{
  "success": true,
  "message": "Order created successfully.",
  "data": {
    "_id": "ORD-1001",
    "customer": "Walk-in Customer",
    "items": [
      {
        "name": "Coffee",
        "quantity": 2,
        "price": 80,
        "subtotal": 160
      },
      {
        "name": "Burger",
        "quantity": 1,
        "price": 120,
        "subtotal": 120
      }
    ],
    "subtotal": 280,
    "tax": 14,
    "discount": 0,
    "grandTotal": 294,
    "paymentMethod": "Cash",
    "status": "Completed"
  },
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# List Response Example

```json
{
  "success": true,
  "message": "Menu items fetched successfully.",
  "data": [
    {
      "_id": "1",
      "name": "Coffee",
      "price": 80
    },
    {
      "_id": "2",
      "name": "Burger",
      "price": 120
    }
  ],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Delete Response

HTTP 200

```json
{
  "success": true,
  "message": "Item deleted successfully.",
  "data": null,
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# Empty List Response

```json
{
  "success": true,
  "message": "No records found.",
  "data": [],
  "timestamp": "2026-08-04T14:20:30.000Z"
}
```

---

# API Versioning

Use URL versioning for future compatibility.

Example:

```
/api/v1/auth/login
/api/v1/orders
/api/v1/menu
```

---

# Naming Conventions

## JSON Keys

Use camelCase.

Example:

```json
{
  "grandTotal": 450,
  "paymentMethod": "Cash"
}
```

Avoid:

```json
{
  "Grand_Total": 450
}
```

---

# Date Format

Always return ISO 8601 timestamps.

Example

```
2026-08-04T14:20:30.000Z
```

---

# Currency

The backend should return numeric values only.

Example

```json
{
  "price": 120,
  "grandTotal": 450
}
```

The frontend is responsible for formatting values as:

```
₹120.00
```

---

# Security Guidelines

- Never return passwords.
- Never expose password hashes.
- Never expose internal server errors.
- Do not leak stack traces.
- Sanitize all error messages.
- Validate all user input before processing.

---

# Best Practices

- Keep response structures consistent.
- Use proper HTTP status codes.
- Return clear and user-friendly messages.
- Include validation details in the `errors` array.
- Use pagination for large datasets.
- Keep API responses predictable.
- Avoid unnecessary fields in the response.
- Document all endpoints using OpenAPI/Swagger.

---

# Summary

Every API response should follow one of these structures:

## Success

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "timestamp": "ISO_DATE"
}
```

## Error

```json
{
  "success": false,
  "message": "...",
  "errors": [],
  "timestamp": "ISO_DATE"
}
```

Following this standard ensures a clean, maintainable, and scalable API for the Restaurant POS application.