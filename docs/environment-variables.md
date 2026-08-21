# Environment Variables

**Project:** Restaurant POS System

**Version:** 1.0.0

---

# Purpose

Environment variables store configuration values outside the source code.

They are used to:

- Protect sensitive information
- Support different environments (Development, Testing, Production)
- Make deployment easier
- Prevent secrets from being committed to Git

---

# Folder Structure

```text
restaurant-pos/

├── apps/
│   ├── client/
│   │   ├── .env
│   │   ├── .env.development
│   │   ├── .env.production
│   │   └── .env.example
│   │
│   └── server/
│       ├── .env
│       ├── .env.development
│       ├── .env.production
│       └── .env.example
```

---

# Client Environment Variables

File

```text
apps/client/.env
```

## Example

```env
VITE_APP_NAME=Restaurant POS

VITE_API_URL=http://localhost:5000/api

VITE_SOCKET_URL=http://localhost:5000

VITE_APP_VERSION=1.0.0

VITE_CURRENCY=₹

VITE_DEFAULT_LANGUAGE=en

VITE_ENABLE_ANALYTICS=false

VITE_ENABLE_NOTIFICATIONS=true
```

---

## Variable Explanation

| Variable | Description |
|-----------|-------------|
| VITE_APP_NAME | Application name |
| VITE_API_URL | Backend API URL |
| VITE_SOCKET_URL | Socket.IO server |
| VITE_APP_VERSION | App version |
| VITE_CURRENCY | Currency symbol |
| VITE_DEFAULT_LANGUAGE | Default language |
| VITE_ENABLE_ANALYTICS | Enable analytics |
| VITE_ENABLE_NOTIFICATIONS | Browser notifications |

---

# Server Environment Variables

File

```text
apps/server/.env
```

## Example

```env
NODE_ENV=development

PORT=5000

HOST=localhost

API_PREFIX=/api

CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/restaurant-pos

JWT_ACCESS_SECRET=replace_with_a_long_random_secret

JWT_REFRESH_SECRET=replace_with_another_long_random_secret

ACCESS_TOKEN_EXPIRES=15m

REFRESH_TOKEN_EXPIRES=7d

BCRYPT_SALT_ROUNDS=10

LOG_LEVEL=info

CORS_ORIGIN=http://localhost:5173

COOKIE_SECRET=replace_with_cookie_secret

RATE_LIMIT_WINDOW_MS=900000

RATE_LIMIT_MAX=100

UPLOAD_PATH=uploads

MAX_FILE_SIZE=5242880

RECEIPT_PRINTER=default

TIMEZONE=Asia/Kolkata

DEFAULT_TAX_PERCENT=5

DEFAULT_CURRENCY=INR
```

---

# Variable Explanation

## Application

| Variable | Description |
|-----------|-------------|
| NODE_ENV | development / production |
| PORT | Server port |
| HOST | Server host |
| API_PREFIX | API base path |

---

## Frontend

| Variable | Description |
|-----------|-------------|
| CLIENT_URL | Frontend URL |
| CORS_ORIGIN | Allowed frontend origin |

---

## Database

| Variable | Description |
|-----------|-------------|
| MONGODB_URI | MongoDB connection string |

Example

```text
Local

mongodb://127.0.0.1:27017/restaurant-pos
```

```text
MongoDB Atlas

mongodb+srv://username:password@cluster.mongodb.net/restaurant-pos
```

---

## Authentication

| Variable | Description |
|-----------|-------------|
| JWT_ACCESS_SECRET | Secret for access token |
| JWT_REFRESH_SECRET | Secret for refresh token |
| ACCESS_TOKEN_EXPIRES | Access token expiry |
| REFRESH_TOKEN_EXPIRES | Refresh token expiry |
| COOKIE_SECRET | Cookie signing secret |

---

## Security

| Variable | Description |
|-----------|-------------|
| BCRYPT_SALT_ROUNDS | Password hashing rounds |
| RATE_LIMIT_WINDOW_MS | Rate limit duration |
| RATE_LIMIT_MAX | Maximum requests |

---

## Logging

| Variable | Description |
|-----------|-------------|
| LOG_LEVEL | info, debug, warn, error |

---

## Uploads

| Variable | Description |
|-----------|-------------|
| UPLOAD_PATH | Upload directory |
| MAX_FILE_SIZE | Maximum upload size |

---

## Restaurant

| Variable | Description |
|-----------|-------------|
| DEFAULT_TAX_PERCENT | Default GST percentage |
| DEFAULT_CURRENCY | INR |
| TIMEZONE | Server timezone |
| RECEIPT_PRINTER | Printer identifier |

---

# Production Example

```env
NODE_ENV=production

PORT=5000

HOST=0.0.0.0

CLIENT_URL=https://restaurant-pos.example.com

API_PREFIX=/api

MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/restaurant-pos

JWT_ACCESS_SECRET=<very_long_random_secret>

JWT_REFRESH_SECRET=<another_long_random_secret>

ACCESS_TOKEN_EXPIRES=15m

REFRESH_TOKEN_EXPIRES=7d

BCRYPT_SALT_ROUNDS=12

LOG_LEVEL=warn

CORS_ORIGIN=https://restaurant-pos.example.com

COOKIE_SECRET=<cookie_secret>

RATE_LIMIT_WINDOW_MS=900000

RATE_LIMIT_MAX=200

UPLOAD_PATH=uploads

MAX_FILE_SIZE=5242880

TIMEZONE=Asia/Kolkata

DEFAULT_TAX_PERCENT=5

DEFAULT_CURRENCY=INR

RECEIPT_PRINTER=default
```

---

# .env.example (Client)

```env
VITE_APP_NAME=

VITE_API_URL=

VITE_SOCKET_URL=

VITE_APP_VERSION=

VITE_CURRENCY=

VITE_DEFAULT_LANGUAGE=

VITE_ENABLE_ANALYTICS=

VITE_ENABLE_NOTIFICATIONS=
```

---

# .env.example (Server)

```env
NODE_ENV=

PORT=

HOST=

API_PREFIX=

CLIENT_URL=

MONGODB_URI=

JWT_ACCESS_SECRET=

JWT_REFRESH_SECRET=

ACCESS_TOKEN_EXPIRES=

REFRESH_TOKEN_EXPIRES=

BCRYPT_SALT_ROUNDS=

LOG_LEVEL=

CORS_ORIGIN=

COOKIE_SECRET=

RATE_LIMIT_WINDOW_MS=

RATE_LIMIT_MAX=

UPLOAD_PATH=

MAX_FILE_SIZE=

TIMEZONE=

DEFAULT_TAX_PERCENT=

DEFAULT_CURRENCY=

RECEIPT_PRINTER=
```

---

# Security Best Practices

- Never commit `.env` files to Git.
- Commit only `.env.example`.
- Use different secrets for development and production.
- Rotate JWT secrets periodically.
- Store production secrets in your hosting platform (e.g., Render, Docker Secrets, GitHub Actions Secrets).
- Use strong, randomly generated secrets (at least 32 characters).
- Restrict CORS to trusted origins only.
- Never expose server secrets to the frontend.

---

# Required Environment Variables

## Client

- `VITE_API_URL`
- `VITE_SOCKET_URL`

## Server

- `PORT`
- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `CLIENT_URL`
- `CORS_ORIGIN`

---

# Git Ignore

```gitignore
# Environment Files
.env
.env.local
.env.development
.env.production
.env.test
```

---

# Future Environment Variables

- Redis Cache
- Email Service (SMTP)
- SMS Gateway
- Payment Gateway (Razorpay/Stripe)
- Cloud Storage (AWS S3/Cloudinary)
- Push Notifications
- Analytics Service
- Error Tracking (Sentry)
- Backup Storage
- Multi-Branch Configuration