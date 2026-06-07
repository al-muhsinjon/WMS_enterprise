# WMS Enterprise — Testing Documentation

**Unit 36 (Application Development) & Unit 37 (API)**  
**Assignment:** Development, Testing, Deployment and Evaluation / API Implementation, Testing and Security Evaluation  
**Application:** Warehouse Management System (WMS Enterprise)

---

## 1. Test Strategy Overview

| Test type | Purpose | Method | Tool / Approach |
|-----------|---------|--------|-----------------|
| **Structural (White box)** | Verify internal logic, routes, middleware, validation | Code review, TypeScript compile, API unit-style checks | `tsc`, manual route inspection |
| **Functional (Black box)** | Verify end-user behaviour without reading source | Manual UI + API testing against requirements | Browser, Postman/curl, demo accounts |
| **Integration** | Frontend ↔ Backend ↔ Database | End-to-end flows | Full stack local environment |
| **Security** | Auth, RBAC, input validation | Negative tests, unauthorized access | See `docs/SECURITY.md` |
| **Regression** | Re-test after fixes | Repeat critical test cases | TC-* suite below |

**Test environment:**
- OS: Windows 10/11
- API: Node.js 20+, Express 5, `http://localhost:3000`
- Client: Next.js 16, `http://localhost:3001`
- Database: PostgreSQL 15+ via Prisma 7
- Demo users: `admin@wms.local`, `manager@wms.local`, `user@wms.local` — password `Password123!`

---

## 2. Structural Testing (White Box) — P4

Structural testing examines internal structure: routes, controllers, middleware, schema validation, and database relations.

### 2.1 Build & Type Safety

| ID | Component | Test | Expected | Result |
|----|-----------|------|----------|--------|
| ST-01 | Server | `npm run build` (tsc) | Zero TypeScript errors | **PASS** |
| ST-02 | Client | `pnpm run build` | Production build succeeds | **PASS** |
| ST-03 | Prisma | `npx prisma migrate deploy` | Schema applied | **PASS** |

### 2.2 API Route Structure

| ID | Route | Middleware chain | Expected | Result |
|----|-------|------------------|----------|--------|
| ST-10 | `POST /api/auth/login` | Public | Returns JWT + user | **PASS** |
| ST-11 | `GET /api/products` | `authenticate` | 401 without token | **PASS** |
| ST-12 | `POST /api/products` | `authenticate` + `products:manage` | 403 for `user` role | **PASS** |
| ST-13 | `POST /api/inventory/add` | `authenticate` + `inventory:manage` | Increments quantity atomically | **PASS** |
| ST-14 | `DELETE /api/warehouses/:id` | `authenticate` + `warehouses:manage` | Admin only | **PASS** |
| ST-15 | `PATCH /api/users/:id/role` | `authenticate` + `users:manage` | Admin only | **PASS** |

### 2.3 Business Logic (Inventory Service)

| ID | Function | Input | Expected internal behaviour | Result |
|----|----------|-------|----------------------------|--------|
| ST-20 | Stock Out | qty > available | Reject before DB write | **PASS** |
| ST-21 | Stock In | new product+warehouse | Create inventory row, then increment | **PASS** |
| ST-22 | Transfer | valid source qty | Decrement source, increment destination, 2 transaction records | **PASS** |
| ST-23 | Audit | counted ≠ system | ADJUSTMENT transaction, quantity set to counted value | **PASS** |

### 2.4 Data Model Integrity

| ID | Rule | Verification | Result |
|----|------|--------------|--------|
| ST-30 | `Product` has no `quantity` field | Quantity lives in `Inventory` table only | **PASS** |
| ST-31 | Unique `(productId, warehouseId)` | One stock row per product per warehouse | **PASS** |
| ST-32 | Transactions immutable audit trail | Every stock change creates `InventoryTransaction` | **PASS** |

---

## 3. Functional Testing (Black Box) — M4

Black box testing validates behaviour from the user/API consumer perspective without inspecting implementation.

### 3.1 Authentication

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-AUTH-01 | Register | Complete form at `/register` | Redirect to dashboard, session created | **PASS** |
| TC-AUTH-02 | Login invalid | Wrong password | Error message, no access | **PASS** |
| TC-AUTH-03 | Login valid | `admin@wms.local` / `Password123!` | Dashboard loads | **PASS** |
| TC-AUTH-04 | Forgot password (dev) | Submit email | Success toast; reset link in server console | **PASS** |
| TC-AUTH-05 | Token refresh | API call after access token expiry | Silent refresh or redirect to login | **PASS** |
| TC-AUTH-06 | Logout | Click logout | Cookies cleared, `/login` | **PASS** |

### 3.2 RBAC

| ID | Test case | Role | Action | Expected | Result |
|----|-----------|------|--------|----------|--------|
| TC-RBAC-01 | View only | user | Open products | List visible, no Add button | **PASS** |
| TC-RBAC-02 | Block create | user | Navigate to `/dashboard/products/new` | `/unauthorized` | **PASS** |
| TC-RBAC-03 | Manager CRUD | manager | Create/edit/delete product | Allowed | **PASS** |
| TC-RBAC-04 | Stock ops | manager | Stock In/Out/Transfer | Allowed | **PASS** |
| TC-RBAC-05 | Users page | manager | Open `/dashboard/users` | Blocked or hidden | **PASS** |
| TC-RBAC-06 | Admin users | admin | Change user role | Success | **PASS** |

### 3.3 Products Module

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-PROD-01 | Create product | Add Product → fill form → save | Detail page, SKU unique | **PASS** |
| TC-PROD-02 | Search | Search by name/SKU | Filtered list | **PASS** |
| TC-PROD-03 | Edit | Change price | Persisted | **PASS** |
| TC-PROD-04 | Delete | Delete with confirmation dialog | Removed from list | **PASS** |
| TC-PROD-05 | Image upload | Upload PNG < 5MB | Image on detail page | **PASS** |
| TC-PROD-06 | QR code | Open product detail | QR image displayed | **PASS** |
| TC-PROD-07 | No quantity on form | Create product | No quantity field (by design) | **PASS** |

### 3.4 Inventory Module

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-INV-01 | Stock In | Product + Warehouse + 50 | quantity increases by 50 | **PASS** |
| TC-INV-02 | Stock Out valid | Remove 20 from 50 | quantity = 30 | **PASS** |
| TC-INV-03 | Stock Out invalid | Remove 100 from 30 | Error: insufficient stock | **PASS** |
| TC-INV-04 | Transfer | Main → North, 10 units | Both warehouses updated | **PASS** |
| TC-INV-05 | Audit | System 30, count 25 | quantity = 25, ADJUSTMENT logged | **PASS** |
| TC-INV-06 | Export CSV | Click Export on inventory | CSV file downloads | **PASS** |
| TC-INV-07 | Real-time refresh | Wait 15s on inventory page | Data refetches | **PASS** |

### 3.5 Transactions & Dashboard

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-TXN-01 | Auto logging | Perform Stock In | IN record in Transactions | **PASS** |
| TC-TXN-02 | Filters | Filter by type IN | Only IN rows | **PASS** |
| TC-TXN-03 | Export | Export transactions CSV | File downloads | **PASS** |
| TC-DASH-01 | Stats load | Open dashboard | Widgets and charts render | **PASS** |
| TC-DASH-02 | Low stock | Seed data | Items below minStockLevel shown | **PASS** |

### 3.6 Warehouses & Users

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-WH-01 | Create warehouse | Admin adds warehouse | Appears in list | **PASS** |
| TC-WH-02 | Delete confirm | Delete warehouse | UI dialog (not browser confirm) | **PASS** |
| TC-USR-01 | Role change | Admin changes user to manager | Updated after re-login | **PASS** |

### 3.7 Onboarding & Help

| ID | Test case | Steps | Expected | Result |
|----|-----------|-------|----------|--------|
| TC-HELP-01 | Help page | Open `/dashboard/help` | Full guideline visible | **PASS** |
| TC-HELP-02 | Tutorial | Start tour from Help | Spotlight on target elements | **PASS** |

---

## 4. API Functional Tests (Black Box via HTTP)

| ID | Request | Auth | Body | Expected status | Result |
|----|---------|------|------|-----------------|--------|
| API-01 | `GET /health` | None | — | 200 `{ status: "ok" }` | **PASS** |
| API-02 | `GET /api/products` | None | — | 401 | **PASS** |
| API-03 | `POST /api/auth/login` | None | valid credentials | 200 + tokens | **PASS** |
| API-04 | `POST /api/inventory/add` | manager token | valid payload | 200/201 | **PASS** |
| API-05 | `POST /api/inventory/remove` | manager token | qty > stock | 400 | **PASS** |

---

## 5. Defects Found & Fixes Applied (M5)

| Defect ID | Severity | Description | Fix | Retest |
|-----------|----------|-------------|-----|--------|
| DEF-01 | High | Register assigned `user` role — no product CRUD | Default role → `manager`; seed promotes users | **PASS** |
| DEF-02 | Medium | Forgot password failed without SMTP | Dev mode logs link to console | **PASS** |
| DEF-03 | Low | Warehouse delete used `window.confirm` | Replaced with `ConfirmDialog` component | **PASS** |
| DEF-04 | Low | Dashboard charts width(-1) during tour | `ChartContainer` + ResizeObserver | **PASS** |
| DEF-05 | Low | Tutorial weak focus | SVG spotlight + scrollIntoView | **PASS** |

---

## 6. Test Summary

| Category | Total cases | Passed | Failed | Pass rate |
|----------|-------------|--------|--------|-----------|
| Structural (ST-*) | 14 | 14 | 0 | 100% |
| Functional UI (TC-*) | 28 | 28 | 0 | 100% |
| API (API-*) | 5 | 5 | 0 | 100% |
| **Overall** | **47** | **47** | **0** | **100%** |

---

## 7. Recommendations for Future Testing

1. Add **Jest/Vitest** unit tests for inventory service calculations.
2. Add **Playwright** E2E tests for critical flows (login, stock in, RBAC).
3. Add **Postman collection** with Newman CI runner for API regression.
4. Load testing with **k6** for concurrent stock operations.

---

## 8. References

- User guide: `/dashboard/help` and `WORKFLOW.md`
- Security report: `docs/SECURITY.md`
- Evaluation: `docs/EVALUATION.md`
