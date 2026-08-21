# Error Handling Guidelines

**Project:** Restaurant POS System (MERN Stack)

**Version:** 1.0

---

# 1. Purpose

This document defines the standard error handling strategy for the Restaurant POS application.

Goals:

- Provide meaningful error messages.
- Prevent application crashes.
- Protect sensitive information.
- Maintain consistent API responses.
- Log errors for debugging.
- Improve user experience.

---

# 2. Error Handling Principles

Every error should be:

- Consistent
- Predictable
- Secure
- Logged
- User-friendly

Never expose:

- Database queries
- Stack traces
- JWT secrets
- Server paths
- Environment variables

---

# 3. Error Categories

## 3.1 Validation Errors

Occurs when user input is invalid.

Examples

- Empty item name
- Invalid email
- Invalid phone number
- Quantity below 1
- Negative price

Example Response

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "price",
      "message": "Price must be greater than zero."
    }
  ]
}
```

---

## 3.2 Authentication Errors

Occurs when login or token is invalid.

Examples

- Wrong password
- Invalid JWT
- Expired token
- Missing token

Response

```json
{
  "success": false,
  "message": "Authentication failed."
}
```

HTTP Status

401 Unauthorized

---

## 3.3 Authorization Errors

Occurs when user has insufficient permissions.

Example

Cashier trying to delete menu items.

Response

```json
{
  "success": false,
  "message": "Access denied."
}
```

Status

403 Forbidden

---

## 3.4 Database Errors

Examples

- Duplicate email
- MongoDB connection failure
- Invalid ObjectId
- Record not found

Response

```json
{
  "success": false,
  "message": "Database operation failed."
}
```

Never expose MongoDB internal errors.

❌ Wrong

```text
MongoServerError: duplicate key error collection...
```

✔ Correct

```json
{
  "success": false,
  "message": "Email already exists."
}
```

---

## 3.5 Business Logic Errors

Examples

- Item unavailable
- Out of stock
- Order already paid
- Table occupied
- Discount exceeds subtotal

Response

```json
{
  "success": false,
  "message": "Selected item is currently unavailable."
}
```

---

## 3.6 Payment Errors

Examples

- Cash less than total
- Card declined
- UPI timeout
- Payment gateway unavailable

Response

```json
{
  "success": false,
  "message": "Payment failed. Please try again."
}
```

---

## 3.7 Network Errors

Examples

- Internet disconnected
- Server unreachable
- API timeout

Frontend Message

```
Unable to connect to server.
Please check your internet connection.
```

---

## 3.8 File Upload Errors

Examples

- Unsupported image
- Image too large
- Upload failed

Response

```json
{
  "success": false,
  "message": "Only JPG, PNG, and WEBP images are allowed."
}
```

---

## 3.9 Printer Errors

Examples

- Printer offline
- Paper finished
- Printer not detected

Frontend Message

```
Unable to print receipt.
Please check printer connection.
```

---

## 3.10 Unexpected Errors

Any unknown server error.

Response

```json
{
  "success": false,
  "message": "Something went wrong."
}
```

Status

500 Internal Server Error

---

# 4. Standard API Response Format

Success

```json
{
  "success": true,
  "message": "Order created successfully.",
  "data": {}
}
```

Failure

```json
{
  "success": false,
  "message": "Unable to create order.",
  "errors": []
}
```

---

# 5. HTTP Status Codes

| Status | Meaning |
|---------|----------|
|200|Success|
|201|Created|
|204|No Content|
|400|Bad Request|
|401|Unauthorized|
|403|Forbidden|
|404|Not Found|
|409|Conflict|
|422|Validation Error|
|429|Too Many Requests|
|500|Internal Server Error|
|503|Service Unavailable|

---

# 6. Backend Error Handling

Every controller should use try-catch.

Example

```javascript
try {
    // business logic
}
catch(error){
    next(error);
}
```

Never send raw errors directly.

Wrong

```javascript
res.send(error);
```

Correct

```javascript
res.status(500).json({
    success:false,
    message:"Internal server error."
});
```

---

# 7. Global Error Middleware

Responsibilities

- Catch unhandled exceptions
- Return formatted responses
- Log errors
- Hide sensitive information

Workflow

```
Request

↓

Controller

↓

Service

↓

Error

↓

Global Error Middleware

↓

Formatted Response
```

---

# 8. Frontend Error Handling

Display toast notifications.

Examples

```
Menu saved successfully.
```

```
Order completed successfully.
```

```
Unable to load menu.
```

```
Server unavailable.
```

Never show technical errors.

Wrong

```
MongoError...
```

Correct

```
Unable to save menu.
Please try again.
```

---

# 9. Form Validation Errors

Show field-specific errors.

Example

```
Item Name

Required
```

```
Price

Must be greater than zero.
```

---

# 10. Logging Strategy

Log

- Server errors
- Authentication failures
- Payment failures
- Printer failures
- Database errors

Do Not Log

- Passwords
- JWT secrets
- Credit card numbers
- OTPs

---

# 11. Error Codes

| Code | Description |
|--------|------------|
|AUTH_001|Invalid credentials|
|AUTH_002|Token expired|
|AUTH_003|Unauthorized|
|MENU_001|Menu item not found|
|MENU_002|Duplicate item|
|ORDER_001|Order not found|
|ORDER_002|Order already completed|
|PAY_001|Payment failed|
|PAY_002|Insufficient cash|
|INV_001|Out of stock|
|SYS_001|Database unavailable|
|SYS_002|Unknown server error|

---

# 12. User-Friendly Messages

Instead of

```
MongoServerError
```

Show

```
Unable to save data.
Please try again.
```

Instead of

```
CastError
```

Show

```
Invalid request.
```

Instead of

```
JWT malformed
```

Show

```
Please login again.
```

---

# 13. Retry Policy

Automatically retry

- Network timeout
- Temporary server error
- Image upload failure

Do Not Retry

- Invalid credentials
- Validation errors
- Authorization errors
- Duplicate data

---

# 14. Offline Handling

If internet is unavailable

Show

```
You are currently offline.
Some features may not work.
```

Queue non-critical requests if offline mode is implemented in the future.

---

# 15. Security Considerations

Never expose

- Stack traces
- Database schema
- API keys
- Internal file paths
- Environment variables
- JWT secret
- MongoDB URI

---

# 16. Testing Error Scenarios

Verify handling for:

- Invalid login
- Expired token
- Invalid ObjectId
- Duplicate email
- Database unavailable
- API timeout
- Payment failure
- Printer disconnected
- Validation failure
- Out-of-stock item
- Unauthorized access
- Large file upload
- Unsupported image format
- Server crash recovery

---

# 17. Future Improvements

- Centralized logging (e.g., Winston/Pino)
- Error monitoring (e.g., Sentry)
- Automatic crash reporting
- Distributed tracing
- Rate limiting and abuse detection
- Audit logs for sensitive operations
- Offline request synchronization
- Printer diagnostics dashboard

---

# 18. Summary

The Restaurant POS application must ensure that:

- Errors are handled consistently.
- Sensitive information is never exposed.
- Users receive clear, actionable messages.
- Developers have sufficient logs for debugging.
- API responses follow a standard format.
- All critical operations are protected by robust error handling.