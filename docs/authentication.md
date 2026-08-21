# Authentication

## Version

1.0.0

---

# Purpose

Authentication verifies the identity of every user before allowing access to the Restaurant POS System.

Only registered users can log in and access protected resources.

---

# Objectives

- Secure user login
- Protect business data
- Prevent unauthorized access
- Support multiple user roles
- Maintain user sessions securely

---

# Authentication Flow

```text
User
    │
    ▼
Enter Email & Password
    │
    ▼
Frontend Validation
    │
    ▼
POST /api/v1/auth/login
    │
    ▼
Backend Validation
    │
    ▼
Find User
    │
    ▼
Compare Password
    │
    ▼
Generate JWT Token
    │
    ▼
Return User Information
    │
    ▼
Save Token
    │
    ▼
Redirect Dashboard
```

---

# Login Screen

Fields

- Email
- Password
- Remember Me
- Login Button

Example

```
Email

admin@restaurant.com

Password

********
```

---

# Login Rules

- Email is required
- Password is required
- Email must be valid
- Password is case-sensitive
- User must be active
- User must not be deleted

---

# Password Policy

Minimum Requirements

- 8 characters
- 1 uppercase letter
- 1 lowercase letter
- 1 number
- 1 special character

Example

```
Restaurant@123
```

---

# Login Request

POST

```
/api/v1/auth/login
```

Request

```json
{
    "email":"admin@restaurant.com",
    "password":"Restaurant@123"
}
```

---

# Login Response

Success

```json
{
    "success": true,
    "message": "Login successful",
    "token": "JWT_TOKEN",
    "user": {
        "_id": "64xxxxx",
        "name": "Admin",
        "email": "admin@restaurant.com",
        "role": "ADMIN"
    }
}
```

---

Failure

```json
{
    "success": false,
    "message": "Invalid email or password"
}
```

---

# Authentication Steps

## Step 1

Receive request

↓

## Step 2

Validate request body

↓

## Step 3

Search user by email

↓

## Step 4

Check account status

↓

## Step 5

Compare hashed password

↓

## Step 6

Generate JWT

↓

## Step 7

Return token

---

# JWT Payload

```json
{
    "id":"64xxxxx",
    "role":"ADMIN",
    "email":"admin@restaurant.com"
}
```

---

# Token Expiration

Access Token

```
24 Hours
```

Refresh Token (Optional)

```
7 Days
```

---

# Protected Routes

Authentication required

```
/dashboard

/orders

/menu

/categories

/users

/reports

/settings

/customers

/inventory

/payments
```

---

# Logout

POST

```
/api/v1/auth/logout
```

Actions

- Remove token
- Clear cookies
- Destroy session (if used)

Response

```json
{
    "success": true,
    "message": "Logged out successfully"
}
```

---

# Forgot Password

Flow

```text
Enter Email

↓

Verify Email

↓

Generate Reset Token

↓

Send Email

↓

Reset Password

↓

Login Again
```

---

# Reset Password Request

POST

```
/api/v1/auth/forgot-password
```

Request

```json
{
    "email":"admin@restaurant.com"
}
```

---

# Reset Password

POST

```
/api/v1/auth/reset-password
```

Request

```json
{
    "token":"RESET_TOKEN",
    "password":"Restaurant@123"
}
```

---

# Account Status

Possible values

```
ACTIVE

INACTIVE

SUSPENDED

DELETED
```

Only ACTIVE users can login.

---

# User Roles

```
SUPER_ADMIN

ADMIN

MANAGER

CASHIER

WAITER

KITCHEN
```

Role permissions are handled by Authorization (RBAC).

---

# Authentication Middleware

Responsibilities

- Verify JWT
- Decode payload
- Attach user to request
- Reject invalid token

Pseudo Flow

```text
Request

↓

Read Authorization Header

↓

Extract Bearer Token

↓

Verify JWT

↓

Token Valid ?

        │
   Yes  │  No
        │
        ▼
 Next()    401 Unauthorized
```

---

# Authorization Header

```
Authorization: Bearer JWT_TOKEN
```

---

# HTTP Status Codes

| Status | Description |
|---------|-------------|
| 200 | Login Successful |
| 201 | Resource Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | User Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

# Security Measures

- Password hashed using bcrypt
- JWT signed with secret key
- HTTPS in production
- Helmet middleware
- CORS whitelist
- Request validation
- Input sanitization
- Rate limiting for login endpoint
- Secure environment variables
- HttpOnly cookies (if cookie-based auth is used)

---

# Environment Variables

```env
PORT=5000

MONGODB_URI=

JWT_SECRET=

JWT_EXPIRES_IN=24h

REFRESH_TOKEN_SECRET=

REFRESH_TOKEN_EXPIRES=7d

BCRYPT_SALT_ROUNDS=12

CLIENT_URL=http://localhost:5173
```

---

# MongoDB User Schema

```javascript
{
    name: String,

    email: String,

    password: String,

    role: String,

    status: String,

    lastLogin: Date,

    createdAt: Date,

    updatedAt: Date
}
```

---

# Business Rules

- Every employee must have a unique email.
- Passwords are never stored in plain text.
- Deleted users cannot log in.
- Suspended users cannot log in.
- Only authenticated users can access protected APIs.
- Tokens must expire automatically.
- Every login updates the user's `lastLogin` timestamp.
- Password changes invalidate existing sessions.

---

# Future Enhancements

- Two-Factor Authentication (2FA)
- Biometric login
- Google Workspace SSO
- Microsoft Entra ID login
- Session management dashboard
- Login history
- Device management
- Account lockout after repeated failed attempts
- Audit logs for authentication events

---

# Dependencies

Backend

- express
- mongoose
- jsonwebtoken
- bcrypt
- express-validator
- cookie-parser
- dotenv
- helmet
- cors

Frontend

- axios
- react-hook-form
- zod
- @hookform/resolvers
- react-router-dom
- @tanstack/react-query

---

# Completion Checklist

- [ ] User login
- [ ] JWT authentication
- [ ] Password hashing
- [ ] Authentication middleware
- [ ] Protected routes
- [ ] Logout
- [ ] Forgot password
- [ ] Reset password
- [ ] Session expiration
- [ ] Security hardening
- [ ] Error handling
- [ ] Validation