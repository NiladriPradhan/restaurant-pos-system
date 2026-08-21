# Testing Guide

**Project:** Restaurant POS System (MERN Stack)

**Version:** 1.0.0

**Status:** Draft

---

# Table of Contents

1. Purpose
2. Testing Strategy
3. Testing Levels
4. Test Environment
5. Test Data
6. Manual Testing Checklist
7. Authentication Testing
8. Authorization Testing
9. Menu Management Testing
10. Category Management Testing
11. Customer Management Testing
12. POS Order Testing
13. Cart Testing
14. Payment Testing
15. Receipt Printing Testing
16. Order Management Testing
17. Dashboard Testing
18. Inventory Testing
19. API Testing
20. Database Testing
21. UI Testing
22. Responsive Testing
23. Performance Testing
24. Security Testing
25. Browser Testing
26. Error Handling Testing
27. Regression Testing
28. Acceptance Testing
29. Bug Report Template
30. Release Checklist

---

# 1. Purpose

This document defines the testing process for the Restaurant POS application.

Objectives

- Ensure system stability
- Prevent production bugs
- Verify business logic
- Validate calculations
- Ensure secure authentication
- Verify printing functionality

---

# 2. Testing Strategy

Testing Types

- Manual Testing
- Unit Testing
- Integration Testing
- API Testing
- End-to-End Testing
- Regression Testing
- User Acceptance Testing

---

# 3. Testing Levels

## Level 1

Unit Testing

Example

- Price calculation
- GST calculation
- Discount calculation

---

## Level 2

Integration Testing

Example

Menu
↓

Cart

↓

Payment

↓

Order

↓

Database

---

## Level 3

End-to-End Testing

Example

Cashier Login

↓

Create Order

↓

Payment

↓

Print Receipt

↓

Save Order

↓

Dashboard Update

---

# 4. Test Environment

## Frontend

React

Node.js

Latest Chrome

Firefox

Edge

---

## Backend

Express.js

MongoDB

JWT Authentication

---

## Database

MongoDB

Test Database Name

restaurant_pos_test

---

# 5. Test Data

## Categories

Coffee

Burger

Pizza

Drinks

Dessert

---

## Menu Items

Coffee

Price: ₹80

GST: 5%

---

Burger

Price: ₹120

GST: 5%

---

Pizza

Price: ₹250

GST: 5%

---

## Users

Admin

Manager

Cashier

---

# 6. Manual Testing Checklist

| Test | Status |
|-------|--------|
| Login | ☐ |
| Logout | ☐ |
| Create Category | ☐ |
| Edit Category | ☐ |
| Delete Category | ☐ |
| Add Menu Item | ☐ |
| Edit Menu Item | ☐ |
| Delete Menu Item | ☐ |
| Search Item | ☐ |
| Add Item to Cart | ☐ |
| Update Quantity | ☐ |
| Remove Item | ☐ |
| Payment | ☐ |
| Print Receipt | ☐ |
| Save Order | ☐ |
| Dashboard Updated | ☐ |

---

# 7. Authentication Testing

## Login

### Test Case

Correct Email

Correct Password

Expected Result

User logs in successfully.

---

### Invalid Password

Expected

Error message displayed.

---

### Empty Fields

Expected

Validation message shown.

---

### Expired JWT

Expected

Redirect to Login page.

---

# 8. Authorization Testing

| Role | Dashboard | POS | Reports | Settings |
|------|-----------|-----|----------|----------|
| Admin | ✔ | ✔ | ✔ | ✔ |
| Manager | ✔ | ✔ | ✔ | ✖ |
| Cashier | ✔ | ✔ | ✖ | ✖ |

---

# 9. Category Management Testing

Test Cases

- Create Category
- Duplicate Category
- Empty Category Name
- Update Category
- Delete Category

Expected

System behaves correctly.

---

# 10. Menu Management Testing

Test

Add Menu Item

Expected

Saved successfully.

---

Test

Negative Price

Expected

Validation error.

---

Test

Duplicate Item

Expected

Error shown.

---

Test

Unavailable Item

Expected

Cannot be added to cart.

---

# 11. Customer Management Testing

Walk-in Customer

Expected

Order created successfully.

---

Registered Customer

Expected

Customer information attached.

---

# 12. POS Order Testing

Scenario

Customer orders

2 Coffee

1 Burger

Expected

Cart displays

Coffee ×2

Burger ×1

---

Subtotal

₹280

GST

₹14

Total

₹294

---

# 13. Cart Testing

Verify

Increase Quantity

Decrease Quantity

Delete Item

Empty Cart

Multiple Items

Expected

Calculations update instantly.

---

# 14. Payment Testing

Cash

Expected

Order completed.

---

UPI

Expected

Transaction recorded.

---

Card

Expected

Payment successful.

---

Split Payment

Expected

Remaining balance calculated.

---

# 15. Receipt Printing Testing

Verify

Restaurant Name

Bill Number

Date

Items

GST

Subtotal

Total

Payment Method

Cashier

Footer

Receipt Alignment

Thermal Printer Compatibility

---

# 16. Order Management Testing

Create Order

Expected

Saved.

---

Update Status

Pending

↓

Preparing

↓

Ready

↓

Completed

Expected

Status updated correctly.

---

Cancel Order

Expected

Status becomes Cancelled.

---

# 17. Dashboard Testing

Verify

Today's Sales

Today's Orders

Revenue

Popular Items

Pending Orders

Completed Orders

Expected

Data updates after every completed order.

---

# 18. Inventory Testing

Reduce Stock

Expected

Ingredients decrease.

---

Low Stock Alert

Expected

Notification displayed.

---

# 19. API Testing

Authentication APIs

POST /auth/login

POST /auth/logout

GET /auth/profile

---

Category APIs

GET /categories

POST /categories

PUT /categories/:id

DELETE /categories/:id

---

Menu APIs

GET /menu

POST /menu

PUT /menu/:id

DELETE /menu/:id

---

Order APIs

GET /orders

POST /orders

GET /orders/:id

PUT /orders/:id

DELETE /orders/:id

---

Payment APIs

POST /payments

GET /payments

---

# 20. Database Testing

Verify

Order stored

Customer stored

Payment stored

User stored

Category stored

Menu stored

Inventory updated

---

# 21. UI Testing

Buttons

Forms

Tables

Search

Pagination

Dropdown

Modal

Toast

Dark Mode (if implemented)

---

# 22. Responsive Testing

Desktop

1920px

1600px

1366px

1280px

Laptop

Tablet

Mobile (Admin pages if supported)

---

# 23. Performance Testing

Measure

Page Load

API Response Time

Database Query Time

Large Order Performance

Dashboard Load

Expected

API < 500 ms

Dashboard < 2 sec

---

# 24. Security Testing

JWT Validation

Password Encryption

SQL Injection (Not Applicable)

NoSQL Injection

XSS

CSRF (if cookie-based auth)

Rate Limiting

Input Validation

Role-based Access Control

---

# 25. Browser Testing

Google Chrome

Microsoft Edge

Mozilla Firefox

Safari (optional)

---

# 26. Error Handling Testing

Server Offline

Expected

Friendly error page.

---

MongoDB Offline

Expected

API returns appropriate error.

---

Invalid Token

Expected

401 Unauthorized.

---

404 Endpoint

Expected

JSON error response.

---

500 Error

Expected

Logged and generic message shown.

---

# 27. Regression Testing

Run after every release.

Checklist

- Login
- Logout
- Create Order
- Payment
- Receipt
- Dashboard
- Reports
- Inventory
- Categories
- Menu
- Customers

---

# 28. Acceptance Testing

Business Owner Checklist

☐ Login works

☐ Menu works

☐ POS works

☐ Payment works

☐ Receipt prints correctly

☐ Reports are accurate

☐ Dashboard updates correctly

☐ Inventory updates correctly

☐ Application is stable

---

# 29. Bug Report Template

## Bug ID

BUG-001

## Title

Short description

## Module

Example

POS

## Severity

Low

Medium

High

Critical

## Steps to Reproduce

1.

2.

3.

## Expected Result

Describe expected behavior.

## Actual Result

Describe actual behavior.

## Screenshot

Attach screenshot if available.

## Status

Open

In Progress

Resolved

Closed

---

# 30. Release Checklist

Before Deployment

- [ ] All tests passed
- [ ] API tested
- [ ] Authentication verified
- [ ] Authorization verified
- [ ] Dashboard verified
- [ ] Reports verified
- [ ] Inventory verified
- [ ] Receipt printing verified
- [ ] Payment verified
- [ ] MongoDB backup completed
- [ ] Environment variables configured
- [ ] Production build successful
- [ ] Security review completed
- [ ] Performance review completed
- [ ] Business owner approval received

---

# Recommended Testing Tools

## Frontend

- Vitest
- React Testing Library
- Playwright

## Backend

- Jest
- Supertest

## API

- Postman
- Bruno
- Insomnia

## Database

- MongoDB Compass

## Performance

- Lighthouse
- Chrome DevTools

## Load Testing

- k6
- Artillery

---

# Success Criteria

The Restaurant POS application is considered production-ready when:

- All critical and high-severity defects are resolved.
- All core business workflows pass end-to-end testing.
- Receipt printing is verified on supported printers.
- Role-based permissions are enforced correctly.
- Order totals, taxes, and discounts are calculated accurately.
- No data loss occurs during normal operations.
- Application performance meets defined targets.
- Business owner signs off after user acceptance testing.