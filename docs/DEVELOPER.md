# WMS Enterprise — Technical / Developer Documentation

**Unit 36 — Technical Documentation**

---

## 1. Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                     CLIENT (Next.js 16)                       │
│  App Router │ TanStack Query │ Axios │ Zustand │ Shadcn UI   │
└────────────────────────────┬─────────────────────────────────┘
                             │ REST + JWT Bearer
┌────────────────────────────▼─────────────────────────────────┐
│                     SERVER (Express 5)                          │
│  Routes → Controllers → Services → Prisma → PostgreSQL         │
└──────────────────────────────────────────────────────────────┘
```

**Ports:** API `3000`, Client `3001`

---

## 2. Repository Structure

```
API/
├── server/                 # Express REST API
│   ├── prisma/
│   │   ├── schema.prisma   # Data model
│   │   └── seed.ts         # Demo data
│   └── src/
│       ├── controllers/    # Request handlers
│       ├── routes/           # Route definitions
│       ├── middleware/       # auth, rbac, upload
│       ├── services/         # Business logic
│       └── app.ts            # Express app
├── client/                 # Next.js frontend
│   ├── app/                # App Router pages
│   ├── features/           # Feature modules
│   ├── lib/api/            # Axios + services
│   └── components/         # Shared UI
├── docs/                   # Submission documentation
└── WORKFLOW.md             # User workflow & test cases
```

---

## 3. Data Model (Key Concept)

### Products vs Inventory

| Table | Purpose | Key fields |
|-------|---------|------------|
| `products` | Catalogue metadata | sku, name, price, categoryId, image |
| `inventory` | Stock per warehouse | productId, warehouseId, **quantity**, minStockLevel |
| `inventory_transactions` | Audit trail | type (IN/OUT/TRANSFER/ADJUSTMENT), quantity |

**Why quantity is NOT on products:** A product can exist in multiple warehouses with different stock levels. Quantity is managed through Inventory operations (Stock In, Out, Transfer, Audit), not product creation.

```
Product "Laptop" (catalogue)
    ├── Main Warehouse: quantity 45
    └── North DC: quantity 12
```

---

## 4. API Endpoints

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | Public | Create account |
| POST | `/login` | Public | Login, return tokens |
| POST | `/refresh` | Refresh token | New access token |
| POST | `/logout` | Yes | Invalidate session |
| GET | `/me` | Yes | Current user profile |
| POST | `/forgot-password` | Public | Send reset link |
| POST | `/reset-password` | Public | Set new password |

### Products — `/api/products`

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/` | Authenticated | List + pagination/filter |
| GET | `/:id` | Authenticated | Single product |
| POST | `/` | products:manage | Create |
| PUT | `/:id` | products:manage | Update |
| DELETE | `/:id` | products:manage | Delete |
| GET | `/:id/qrcode` | Authenticated | QR code image |

### Inventory — `/api/inventory`

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/` | inventory:view | Stock list |
| POST | `/add` | inventory:manage | Stock In |
| POST | `/remove` | inventory:manage | Stock Out |
| POST | `/transfer` | inventory:manage | Transfer between warehouses |
| POST | `/audit` | inventory:manage | Physical count adjustment |
| GET | `/transactions` | transactions:view | Transaction history |
| GET | `/export` | inventory:view | CSV export |

### Warehouses — `/api/warehouses`

| Method | Path | Permission |
|--------|------|------------|
| GET | `/` | warehouses:view |
| POST | `/` | warehouses:manage |
| PUT | `/:id` | warehouses:manage |
| DELETE | `/:id` | warehouses:manage |

### Users — `/api/users` (admin)

| Method | Path | Permission |
|--------|------|------------|
| GET | `/` | users:manage |
| PATCH | `/:id/role` | users:manage |
| GET | `/roles` | users:manage |

### Other

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/stats` | Dashboard aggregates |
| GET | `/api/categories` | Product categories |
| POST | `/api/upload/product-image` | Image upload |
| GET | `/health` | Health check |

---

## 5. Authentication Flow

1. Client `POST /api/auth/login` → receives `accessToken` + `refreshToken`
2. Tokens stored in cookies/localStorage via auth service
3. Axios interceptor attaches `Authorization: Bearer <accessToken>`
4. On 401 → `token-refresh.service.ts` calls `/api/auth/refresh`
5. On refresh failure → redirect to `/login`

---

## 6. RBAC

**Server:** `server/src/middleware/rbac.middleware.ts`  
**Client:** `client/config/roles.ts` + `RoleGuard` component

Permissions must match on both sides; server is authoritative.

---

## 7. Frontend Feature Modules

| Feature | Path | Routes |
|---------|------|--------|
| auth | `features/auth/` | `/login`, `/register` |
| products | `features/products/` | `/dashboard/products/*` |
| inventory | `features/inventory/` | `/dashboard/inventory`, `/transactions` |
| warehouses | `features/warehouses/` | `/dashboard/warehouses` |
| users | `features/users/` | `/dashboard/users` |
| dashboard | `features/dashboard/` | `/dashboard` |
| help | `features/help/` | `/dashboard/help` |
| onboarding | `features/onboarding/` | Tour overlay |

---

## 8. Key Dependencies

### Server
- express, prisma, @prisma/adapter-pg, bcrypt, jsonwebtoken, multer, nodemailer, qrcode

### Client
- next, react, @tanstack/react-query, axios, react-hook-form, zod, zustand, recharts, shadcn/radix

---

## 9. Development Commands

```powershell
# Server
cd server
npm run dev          # Development with nodemon
npm run build        # TypeScript compile
npm run db:seed      # Seed demo data
npm run db:promote -- email@example.com admin

# Client
cd client
pnpm dev
pnpm run build
```

---

## 10. Adding a New Feature (Convention)

1. Define Prisma model + migration (if needed)
2. Create controller + routes in `server/src/`
3. Add permission to RBAC middleware + `client/config/roles.ts`
4. Add API methods to `client/lib/api/services/api.service.ts`
5. Create `features/<name>/` with hooks, components, types
6. Add route in `client/app/dashboard/`
7. Update sidebar in `app-sidebar.tsx`
8. Document in WORKFLOW.md and Help guide

---

## 11. Related Documents

- `WORKFLOW.md` — User workflows and manual test cases
- `docs/TESTING.md` — Formal test documentation
- `docs/SECURITY.md` — Security report
- `docs/DEPLOYMENT.md` — Deployment instructions
- `docs/EVALUATION.md` — Project evaluation
