# WMS Enterprise — Security Findings & Vulnerability Report

**Unit 37 — D1 / D4: API Security Evaluation**  
**Application:** Warehouse Management System (WMS Enterprise)

---

## 1. Executive Summary

WMS Enterprise implements a JWT-based REST API with role-based access control (RBAC), password hashing, input validation, and Prisma ORM for SQL injection mitigation. This report documents identified risks, mitigations in place, residual risks, and recommendations.

**Overall risk level:** **Low–Medium** (suitable for academic/demo deployment; additional hardening required for public production).

---

## 2. Threat Model

| Asset | Threat | Impact |
|-------|--------|--------|
| User credentials | Brute force, credential stuffing | Account compromise |
| JWT tokens | Theft via XSS, localStorage | Session hijacking |
| API endpoints | Unauthorized access | Data breach, stock manipulation |
| File uploads | Malicious files | Server compromise |
| Database | SQL injection | Full data exposure |
| Password reset tokens | Token guessing/leak | Account takeover |

---

## 3. Security Controls Implemented

### 3.1 Authentication

| Control | Implementation | Status |
|---------|----------------|--------|
| Password hashing | bcrypt on register/login | ✅ Implemented |
| JWT access token | Short-lived (default 15m) | ✅ Implemented |
| Refresh token | HTTP-only style flow via API | ✅ Implemented |
| Protected routes | `authenticate` middleware on all `/api/*` except auth | ✅ Implemented |
| Password reset | Time-limited token, dev mode logging | ✅ Implemented |

### 3.2 Authorization (RBAC)

| Role | Permissions |
|------|-------------|
| admin | Full access including users & warehouses |
| manager | Products + inventory manage, view transactions |
| user | Read-only dashboard, products, inventory, transactions |

- Server-side: `requirePermission()` middleware on sensitive routes.
- Client-side: `RoleGuard`, route middleware, sidebar filtering (defence in depth; server is authoritative).

### 3.3 Input Validation

| Layer | Method |
|-------|--------|
| Client | Zod schemas + React Hook Form |
| Server | Request body checks in controllers |
| Database | Prisma typed queries, foreign keys, unique constraints |

### 3.4 SQL Injection

**Risk:** Classic SQL injection via raw queries.  
**Mitigation:** Prisma ORM uses parameterized queries exclusively.  
**Status:** ✅ **Mitigated**

### 3.5 Cross-Site Scripting (XSS)

**Risk:** Stored XSS in product names/notes rendered in UI.  
**Mitigation:** React escapes output by default; no `dangerouslySetInnerHTML` in user content areas.  
**Residual risk:** Low.  
**Recommendation:** Sanitize rich text if added later.

### 3.6 Cross-Site Request Forgery (CSRF)

**Risk:** State-changing requests from malicious sites.  
**Current state:** API uses Bearer tokens from client storage — cookies less exposed to CSRF for API calls.  
**Residual risk:** Medium if cookie-based auth added without CSRF tokens.  
**Recommendation:** Add CSRF protection if switching to cookie-only sessions.

### 3.7 CORS

**Current:** `cors()` enabled broadly.  
**Risk:** Any origin can call API from browser if attacker has token.  
**Recommendation:** Restrict `origin` to `FRONTEND_URL` in production.

```env
# Recommended production
CORS_ORIGIN=https://your-wms-domain.com
```

### 3.8 File Upload Security

| Check | Status |
|-------|--------|
| File type filter (images) | ✅ Multer filter |
| Size limit | ✅ Configured |
| Storage outside web root execution | ✅ Static `/uploads` only |
| Virus scanning | ❌ Not implemented |

**Recommendation:** Validate magic bytes, rename files to UUID, scan in production.

### 3.9 Rate Limiting

**Status:** ❌ Not implemented  
**Risk:** Brute force on `/api/auth/login` and password reset.  
**Recommendation:** Add `express-rate-limit` — e.g. 5 login attempts per IP per 15 minutes.

### 3.10 Secrets Management

| Secret | Storage |
|--------|---------|
| `JWT_SECRET` | `.env` (not committed) |
| `DATABASE_URL` | `.env` |
| SMTP credentials | `.env` |

**Recommendation:** Use environment secrets manager (Azure Key Vault, AWS Secrets Manager) in production.

---

## 4. Vulnerability Assessment Results

| ID | Vulnerability | Severity | Likelihood | Status | Remediation |
|----|---------------|----------|------------|--------|-------------|
| SEC-01 | No rate limiting on login | Medium | Medium | Open | Add rate limiter |
| SEC-02 | Broad CORS policy | Low | Low | Open | Whitelist frontend origin |
| SEC-03 | JWT in localStorage (XSS theft) | Medium | Low | Accepted* | Consider httpOnly cookies |
| SEC-04 | No HTTPS enforcement (dev) | Low | N/A dev | Open for prod | Force HTTPS behind reverse proxy |
| SEC-05 | Password policy basic | Low | Medium | Partial | Min length enforced via Zod |
| SEC-06 | No audit log for admin actions | Low | Low | Open | Log role changes |
| SEC-07 | SQL injection | High | Low | **Mitigated** | Prisma ORM |
| SEC-08 | Unauthorized API access | High | Low | **Mitigated** | JWT + RBAC |
| SEC-09 | Insufficient stock bypass | Medium | Low | **Mitigated** | Server-side qty check |
| SEC-10 | IDOR on resources | Medium | Low | **Mitigated** | Auth required; RBAC on mutations |

\*Accepted for academic project with documented trade-off.

---

## 5. API Security Test Results

| Test | Procedure | Expected | Result |
|------|-----------|----------|--------|
| Unauthenticated product list | `GET /api/products` no header | 401 | **PASS** |
| User creates product | `user` token + `POST /api/products` | 403 | **PASS** |
| Invalid JWT | Malformed Bearer token | 401 | **PASS** |
| Stock out over limit | qty=999999 | 400 error | **PASS** |
| Admin-only user patch | `manager` changes role | 403 | **PASS** |

---

## 6. Data Security Report (D4)

### 6.1 Data Classification

| Data type | Classification | Protection |
|-----------|----------------|------------|
| Passwords | Sensitive | bcrypt hash only |
| JWT payloads | Sensitive | Signed, short TTL |
| Product/inventory | Business | Auth + RBAC |
| Transaction audit | Business critical | Append-only pattern |
| Reset tokens | Sensitive | Hashed/expiring |

### 6.2 Data at Rest

- PostgreSQL database — encrypt disk at infrastructure level (RDS/cloud).
- Uploaded images in `uploads/` — restrict filesystem permissions.

### 6.3 Data in Transit

- Development: HTTP localhost.
- Production requirement: TLS 1.2+ (nginx/Caddy/Cloudflare).

### 6.4 GDPR / Privacy Note

Demo seed uses fictional emails (`@wms.local`). Production requires privacy policy and data retention rules.

---

## 7. Recommendations Priority Matrix

| Priority | Action |
|----------|--------|
| **P1** | Rate limit auth endpoints |
| **P1** | Restrict CORS to frontend URL |
| **P2** | HTTPS + secure headers (Helmet.js) |
| **P2** | httpOnly refresh token cookies |
| **P3** | Admin audit logging |
| **P3** | Automated dependency scanning (`npm audit`) |

---

## 8. Conclusion

The application demonstrates appropriate security fundamentals for a BTEC Level 5 project: authentication, authorization, ORM-based SQL protection, and server-side validation of business rules. Residual risks are documented with clear remediation paths for production deployment.
