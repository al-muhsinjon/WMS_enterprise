# WMS Enterprise — Deployment Guide

**Unit 36 — Deploy application or provide clear deployment instructions**

---

## 1. System Requirements

| Component | Minimum |
|-----------|---------|
| Node.js | 20.x LTS |
| PostgreSQL | 15+ |
| pnpm | 9+ (client) |
| npm | 10+ (server) |
| RAM | 2 GB |
| Disk | 1 GB + uploads |

---

## 2. Local Development Deployment

### 2.1 Clone & Install

```powershell
git clone <repository-url>
cd API
```

### 2.2 Database Setup

```powershell
# Create PostgreSQL database
# Example: createdb wms_enterprise

cd server
npm install
copy .env.example .env   # if exists, or create .env manually
```

**server/.env:**

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/wms_enterprise"
JWT_SECRET="your-long-random-secret-min-32-chars"
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
PORT=3000
FRONTEND_URL=http://localhost:3001
DEFAULT_REGISTER_ROLE=manager
SMTP_DEV_MODE=true
```

```powershell
npx prisma migrate deploy
npm run db:seed
npm run dev
```

API runs at **http://localhost:3000**

### 2.3 Client Setup

```powershell
cd ../client
pnpm install
```

**client/.env.local:**

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

```powershell
pnpm dev
```

Client runs at **http://localhost:3001**

### 2.4 Demo Login

| Email | Password | Role |
|-------|----------|------|
| admin@wms.local | Password123! | admin |
| manager@wms.local | Password123! | manager |
| user@wms.local | Password123! | user |

---

## 3. Production Build

### 3.1 Server

```powershell
cd server
npm run build
npm start
```

Output: `dist/index.js`

### 3.2 Client

```powershell
cd client
pnpm run build
pnpm start
```

Default Next.js port: **3000** — use `PORT=3001 pnpm start` or configure reverse proxy.

---

## 4. Production Deployment Architecture

```
                    ┌─────────────┐
   Users ─────────► │   Nginx /   │
                    │   Caddy     │  HTTPS (443)
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
     ┌─────────────────┐     ┌─────────────────┐
     │  Next.js (3001) │     │ Express (3000)  │
     │  Static + SSR    │────►│  REST API       │
     └─────────────────┘     └────────┬────────┘
                                      │
                                      ▼
                             ┌─────────────────┐
                             │  PostgreSQL     │
                             └─────────────────┘
```

### 4.1 Nginx Example (reverse proxy)

```nginx
server {
    listen 443 ssl;
    server_name wms.example.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }

    location /uploads {
        proxy_pass http://127.0.0.1:3000;
    }
}
```

### 4.2 Production Environment Variables

**server/.env (production):**

```env
NODE_ENV=production
DATABASE_URL=postgresql://...
JWT_SECRET=<strong-secret>
FRONTEND_URL=https://wms.example.com
SMTP_DEV_MODE=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
```

**client/.env.production:**

```env
NEXT_PUBLIC_API_URL=https://wms.example.com
```

---

## 5. Cloud Deployment Options

| Platform | Server | Client | Database |
|----------|--------|--------|----------|
| **Railway** | Node service | Static/Next | Railway PostgreSQL |
| **Render** | Web service | Static site | Render PostgreSQL |
| **Vercel + Railway** | Railway API | Vercel Next.js | External PostgreSQL |
| **Docker** | Container | Container | Container |

### 5.1 Docker (optional outline)

```dockerfile
# server/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Run migrations on deploy: `npx prisma migrate deploy`

---

## 6. Post-Deployment Checklist

- [ ] `DATABASE_URL` points to production DB
- [ ] `JWT_SECRET` is unique and secure
- [ ] `npm run db:seed` run once (or manual admin creation)
- [ ] HTTPS enabled
- [ ] CORS restricted to frontend domain
- [ ] `uploads/` directory writable and backed up
- [ ] Health check: `GET /health` returns 200
- [ ] Smoke test: login → dashboard → stock in

---

## 7. Maintenance

```powershell
# Promote user to admin
cd server
npm run db:promote -- email@example.com admin

# Database backup (PostgreSQL)
pg_dump -U USER wms_enterprise > backup.sql

# Update application
git pull
cd server && npm install && npm run build && npx prisma migrate deploy
cd ../client && pnpm install && pnpm run build
```

---

## 8. Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 on all API calls | Check JWT_SECRET unchanged; re-login |
| CORS error | Set FRONTEND_URL and restrict CORS |
| Permission denied after promote | Logout and login again |
| Client build fails with npm | Use **pnpm** in `client/` |
| Forgot password no email | Set SMTP or use dev console link |
