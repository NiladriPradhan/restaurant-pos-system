# Restaurant POS - Production Deployment Guide

This guide provides step-by-step instructions for building, hardening, and deploying the **Restaurant POS** monorepo application to a production environment.

---

## 1. System Architecture Overview

```
                          +-------------------------+
                          |   HTTPS Client Browser  |
                          +------------+------------+
                                       |
                                       v
                          +-------------------------+
                          |    Nginx Reverse Proxy  |
                          |   (SSL/TLS Termination) |
                          +----+---------------+----+
                               |               |
                 Static Assets |               | /api Requests
                               v               v
                +------------------+   +-------------------+
                | React Single-Page|   | Express Node API  |
                | App (Dist Bundle)|   |  (PM2 Cluster)    |
                +------------------+   +---------+---------+
                                                 |
                                                 v
                                       +-------------------+
                                       |   MongoDB Server  |
                                       +-------------------+
```

- **Monorepo Engine**: `pnpm` workspaces + `turbo` pipeline orchestrator.
- **Frontend App (`apps/client`)**: Vite + React SPA, compiled into static assets in `apps/client/dist`.
- **Backend App (`apps/server`)**: Node.js + Express REST API compiled via TypeScript into `apps/server/dist`.
- **Database**: MongoDB (Self-hosted or MongoDB Atlas cluster).

---

## 2. Environment Variable Matrix

### Client-Side Variables (`apps/client/.env`)
All client variables MUST begin with `VITE_`. They are embedded into the client bundle at build time and are **PUBLICLY VISIBLE** in browser developer tools. NEVER put private keys or database connection strings here.

| Variable Name | Description | Example (Production) | Exposed to Client? |
|---|---|---|---|
| `VITE_APP_NAME` | Public Application Title | `Restaurant POS` | YES |
| `VITE_API_URL` | Production REST API Endpoint | `https://pos.yourdomain.com/api` | YES |
| `VITE_SOCKET_URL` | Production WebSocket Endpoint | `https://pos.yourdomain.com` | YES |
| `VITE_APP_VERSION` | Application Version | `1.0.0` | YES |
| `VITE_CURRENCY` | Default POS Display Currency | `₹` | YES |

### Server-Side Variables (`apps/server/.env`)
Server variables contain sensitive secrets. Store these securely on your server host or secret manager.

| Variable Name | Description | Example (Production) | Safe for Client? |
|---|---|---|---|
| `NODE_ENV` | Application environment mode | `production` | NO |
| `PORT` | Node server listening port | `5000` | NO |
| `HOST` | Host address binding | `127.0.0.1` | NO |
| `CLIENT_URL` | Frontend URL for CORS | `https://pos.yourdomain.com` | NO |
| `CORS_ORIGIN` | CORS Allowed Origins | `https://pos.yourdomain.com` | NO |
| `MONGODB_URI` | MongoDB Connection URI | `mongodb+srv://user:pass@cluster.mongodb.net/pos_db` | NO |
| `JWT_ACCESS_SECRET` | 256-bit secret for Access Token | *(Strong random hex string)* | NO |
| `JWT_REFRESH_SECRET` | 256-bit secret for Refresh Token | *(Strong random hex string)* | NO |
| `COOKIE_SECRET` | Secret for signed cookies | *(Strong random hex string)* | NO |
| `BCRYPT_SALT_ROUNDS` | Password hashing salt cost | `10` or `12` | NO |
| `RATE_LIMIT_WINDOW_MS` | Rate limiting window (ms) | `900000` (15 mins) | NO |
| `RATE_LIMIT_MAX` | Max requests per IP per window | `100` | NO |

---

## 3. Production Build Pipeline

Run the build steps from the repository root:

```bash
# 1. Install dependencies
pnpm install --frozen-lockfile

# 2. Execute strict typecheck across all workspace packages
pnpm typecheck

# 3. Execute linters
pnpm lint

# 4. Run full test suite
pnpm test

# 5. Build production bundles for client and server
pnpm build
```

The build artifacts will be produced in:
- Backend: `apps/server/dist/`
- Frontend: `apps/client/dist/`

---

## 4. Database Setup & Optimization

1. **MongoDB Atlas / Cluster Provisioning**:
   Ensure MongoDB 6.0+ is running with a replica set (required for multi-document ACID transactions used in Inventory & POS order completion).

2. **Disable Automatic Index Creation in Production**:
   The application automatically sets `autoIndex: false` when `NODE_ENV=production` to prevent index build locks on high-traffic databases.

3. **Pre-building Indexes**:
   Execute database index migration before launching production traffic:
   ```bash
   pnpm --filter @restaurant-pos/server seed
   ```

---

## 5. Security & Hardening Configuration

1. **HTTP Security Headers**: Powered by `helmet`. Strict CSP, HSTS, and X-Content-Type-Options are applied automatically.
2. **CORS Hardening**: Strict origin matching against `CORS_ORIGIN`. Wildcards (`*`) are rejected when credentials (`SameSite`/`HttpOnly` cookies) are enabled.
3. **Session Cookies**:
   - `HttpOnly: true` (prevents XSS access)
   - `Secure: true` (requires HTTPS)
   - `SameSite: 'strict'` (prevents CSRF attacks)
4. **Audit Logs**: All critical mutating actions (user management, order cancellations, stock overrides, price changes) are automatically written to the `AuditLog` collection.

---

## 6. PM2 Process Management Setup

Create an `ecosystem.config.js` file in your server directory or deployment root:

```javascript
module.exports = {
  apps: [
    {
      name: 'restaurant-pos-api',
      script: './apps/server/dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      max_memory_restart: '500M',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      merge_logs: true,
    },
  ],
};
```

Start the application with PM2:
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

---

## 7. Nginx Reverse Proxy Configuration

Create an Nginx configuration file at `/etc/nginx/sites-available/restaurant-pos`:

```nginx
server {
    listen 80;
    server_name pos.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name pos.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/pos.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pos.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Static Frontend File Serving
    root /var/www/restaurant-pos/apps/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Proxying
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static Uploaded Media Files
    location /uploads/ {
        alias /var/www/restaurant-pos/apps/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

---

## 8. Health Checks & Verification

After deployment, verify system health:

```bash
# REST API Health Check Endpoint
curl -i https://pos.yourdomain.com/api/health
```

Expected Response:
```json
{
  "status": "ok",
  "environment": "production",
  "timestamp": "2026-08-18T15:00:00.000Z"
}
```