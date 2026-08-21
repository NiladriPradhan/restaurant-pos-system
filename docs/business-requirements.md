# 01 - Business Requirements Document (BRD)

## Document Information

| Field       | Value                                |
| ----------- | ------------------------------------ |
| Project     | Restaurant POS System                |
| Document    | Business Requirements Document (BRD) |
| Version     | 1.0.0                                |
| Status      | Draft                                |
| Prepared By | Development Team                     |
| Technology  | MERN Stack                           |

---

# 1. Purpose

The purpose of this document is to define the business requirements for the Restaurant POS System. It describes the business goals, functional requirements, non-functional requirements, business rules, user roles, and system constraints that guide the design and development of the application.

This document acts as the agreement between stakeholders, developers, designers, and testers regarding what the system must deliver.

---

# 2. Business Objectives

The Restaurant POS System must help restaurants:

* Reduce billing time.
* Eliminate manual calculation errors.
* Improve customer service.
* Increase cashier productivity.
* Maintain complete sales records.
* Support multiple payment methods.
* Generate accurate business reports.
* Reduce paper-based record keeping.
* Improve operational efficiency.

---

# 3. Stakeholders

## Restaurant Owner

Responsibilities:

* Owns the business.
* Reviews reports.
* Configures restaurant settings.
* Monitors sales.

---

## Restaurant Manager

Responsibilities:

* Manages daily operations.
* Supervises employees.
* Reviews reports.
* Updates menu prices.

---

## Cashier

Responsibilities:

* Creates customer orders.
* Generates bills.
* Receives payments.
* Prints receipts.

---

## Waiter

Responsibilities:

* Takes customer orders.
* Updates table orders.
* Sends orders to the kitchen.

---

## Kitchen Staff

Responsibilities:

* Receives food orders.
* Updates preparation status.
* Marks completed orders.

---

## Customer

Responsibilities:

* Places food orders.
* Makes payments.
* Receives printed receipts.

---

# 4. Functional Requirements

## Authentication

The system shall:

* Allow secure login.
* Allow secure logout.
* Support role-based access.
* Protect private pages.
* Store encrypted passwords.
* Validate user credentials.

---

## User Management

The system shall:

* Create users.
* Update users.
* Disable users.
* Assign roles.
* Reset passwords.

---

## Category Management

The system shall:

* Create food categories.
* Edit categories.
* Delete categories.
* Display categories.

Example:

* Coffee
* Burger
* Pizza
* Drinks
* Dessert

---

## Menu Management

The system shall:

* Add menu items.
* Edit menu items.
* Remove menu items.
* Upload item images.
* Set prices.
* Configure GST/Tax.
* Mark items available or unavailable.

---

## POS Billing

The cashier shall be able to:

* Search menu items.
* Browse by category.
* Add items to the cart.
* Increase quantity.
* Decrease quantity.
* Remove items.
* Add customer details (optional).
* Apply discounts.
* Apply taxes.
* View running total.
* Complete the order.

---

## Order Management

The system shall:

* Create orders.
* Update orders before payment.
* Cancel orders.
* Complete orders.
* View previous orders.
* Search orders by Bill Number.
* Search orders by Date.
* Search orders by Customer.
* Search orders by Cashier.

---

## Payment Management

The system shall support:

* Cash
* Card
* UPI
* Split Payment

The system shall:

* Calculate change for cash payments.
* Record payment transactions.
* Link payments with orders.

---

## Receipt Printing

The system shall:

* Generate a printable receipt.
* Include restaurant information.
* Include ordered items.
* Show taxes.
* Show discounts.
* Show payment method.
* Show cashier name.
* Show order date and time.
* Show grand total.

---

## Dashboard

The dashboard shall display:

* Today's sales.
* Number of orders.
* Total revenue.
* Pending orders.
* Completed orders.
* Popular menu items.
* Payment summaries.

---

## Reports

The system shall generate:

* Daily Sales Report.
* Weekly Sales Report.
* Monthly Sales Report.
* Yearly Sales Report.
* Product Sales Report.
* Category Sales Report.
* Payment Report.
* Cashier Performance Report.

---

# 5. Non-Functional Requirements

## Performance

* Dashboard loads within 3 seconds.
* Order creation completes within 2 seconds.
* Receipt generation completes within 2 seconds.

---

## Availability

* System availability should be at least 99%.

---

## Security

* JWT Authentication.
* Password hashing.
* Secure API endpoints.
* Input validation.
* Role-based authorization.
* Audit logging for critical actions.

---

## Scalability

The application should support:

* Thousands of menu items.
* Millions of historical orders.
* Multiple restaurant branches (future).

---

## Reliability

The application should:

* Prevent duplicate orders.
* Prevent duplicate payments.
* Maintain transaction integrity.
* Recover gracefully from server errors.

---

## Usability

The interface should:

* Be easy to learn.
* Require minimal training.
* Support keyboard shortcuts.
* Work on desktop and tablet devices.

---

# 6. Business Rules

### BR-001

Only authenticated users can access the system.

---

### BR-002

Every user must have exactly one role.

---

### BR-003

Only Admin can create or delete users.

---

### BR-004

Only available menu items can be added to an order.

---

### BR-005

Item quantity cannot be less than 1.

---

### BR-006

An order must contain at least one menu item.

---

### BR-007

A completed order cannot be edited.

---

### BR-008

A cancelled order cannot receive a payment.

---

### BR-009

Each bill must have a unique bill number.

---

### BR-010

Every successful payment must generate a receipt.

---

### BR-011

Taxes must be calculated automatically according to system settings.

---

### BR-012

Discounts cannot exceed the configured maximum limit.

---

# 7. Constraints

* Internet connection is required.
* MongoDB is the primary database.
* Desktop browser is the primary platform.
* Thermal printer support is required.
* Users must log in before accessing protected features.

---

# 8. Assumptions

* Restaurant menu is configured before operations begin.
* Taxes are configured by the administrator.
* Cashiers receive training before using the system.
* Printer is connected and configured.
* Time zone is set correctly.

---

# 9. Acceptance Criteria

The system will be accepted if it can:

* Authenticate users securely.
* Create customer orders successfully.
* Calculate totals correctly.
* Process payments.
* Print receipts.
* Store orders in MongoDB.
* Generate accurate reports.
* Enforce role-based permissions.
* Prevent unauthorized access.
* Handle invalid inputs gracefully.

---

# 10. Risks

| Risk                  | Impact               | Mitigation                        |
| --------------------- | -------------------- | --------------------------------- |
| Internet outage       | Billing interruption | Future offline mode               |
| Printer failure       | Receipt unavailable  | Reprint option after reconnecting |
| Incorrect menu prices | Billing errors       | Role-based menu management        |
| Database failure      | Data loss            | Automated backups                 |
| Unauthorized access   | Security risk        | JWT + RBAC + password hashing     |

---

# 11. Future Business Requirements

Future versions may include:

* QR code ordering.
* Customer loyalty points.
* Online food delivery.
* Inventory automation.
* Supplier management.
* Expense tracking.
* Kitchen Display System (KDS).
* Multi-branch management.
* Offline synchronization.
* AI-powered sales forecasting.

---

# 12. Approval

This Business Requirements Document defines the agreed business scope and expected behavior of the Restaurant POS System. Any future feature additions or requirement changes should be reviewed, documented, and approved before implementation to maintain consistency and project quality.
