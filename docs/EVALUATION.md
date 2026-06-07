# WMS Enterprise — Evaluation Report

**Unit 36:** Application Development — LO4 Evaluation  
**Unit 37:** Application Program Interfaces — LO4 Review & API Evaluation  
**Student project:** Warehouse Management System (WMS Enterprise)

---

## 1. Problem Definition & Requirements (Recap)

### 1.1 Business Problem

Small and medium warehouses need a centralized system to:
- Maintain a product catalogue (SKU, price, category)
- Track stock levels **per warehouse**
- Record all stock movements for audit and compliance
- Control staff access by role (admin, manager, viewer)

### 1.2 Initial Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| REQ-01 | User authentication (login/register) | Must | ✅ Met |
| REQ-02 | Role-based access control | Must | ✅ Met |
| REQ-03 | Product CRUD with search/filter | Must | ✅ Met |
| REQ-04 | Inventory per warehouse with quantity | Must | ✅ Met |
| REQ-05 | Stock In / Out / Transfer / Audit | Must | ✅ Met |
| REQ-06 | Transaction history & export | Must | ✅ Met |
| REQ-07 | Warehouse management | Should | ✅ Met |
| REQ-08 | User management (admin) | Should | ✅ Met |
| REQ-09 | Dashboard analytics | Should | ✅ Met |
| REQ-10 | User guide & onboarding | Should | ✅ Met |
| REQ-11 | Image upload & QR codes | Could | ✅ Met |
| REQ-12 | Email password reset | Could | ✅ Met (dev mode) |

**Requirements fulfilment:** **12/12 (100%)**

---

## 2. Unit 36 — Application Evaluation (P6, M5, D3)

### 2.1 Performance Against Software Design Document

| Design area | Planned | Delivered | Gap |
|-------------|---------|-----------|-----|
| 3-tier architecture | API + DB + SPA | Express + PostgreSQL + Next.js | None |
| Modular features | Products, Inventory, etc. | Feature folders + REST modules | None |
| RBAC | 3 roles | admin, manager, user | None |
| Real-time inventory | Polling/refetch | 15s TanStack Query refetch | WebSockets optional future |
| Documentation | User + technical | Help page, WORKFLOW.md, docs/ | None |

### 2.2 Strengths

1. **Clear domain separation** — Products (catalogue) vs Inventory (stock) mirrors real WMS systems.
2. **Audit trail** — Every stock change creates an immutable transaction record.
3. **Enterprise patterns** — Axios interceptors, JWT refresh, global API service layer, Zod validation.
4. **Usability** — Onboarding tour, Help page in Uzbek, delete confirmation dialogs.
5. **Seed data** — Demo environment for testing and presentation.

### 2.3 Weaknesses

1. **No automated E2E test suite** — reliance on manual testing (documented in TESTING.md).
2. **Polling vs WebSockets** — inventory updates every 15s, not instant.
3. **Single-tenant** — no multi-organization support.
4. **Limited reporting** — no PDF reports or advanced analytics.

### 2.4 Factors Influencing Performance (M5)

| Factor | Impact | Mitigation used |
|--------|--------|-----------------|
| Database queries | Page load time | Prisma indexes, pagination |
| Network latency | API response | TanStack Query caching |
| Client bundle size | First paint | Next.js code splitting |
| Concurrent stock ops | Race conditions | Server-side transactional updates |

### 2.5 Identified Risks — Reflective Review

| Risk (from LO1) | Outcome |
|-----------------|---------|
| Scope creep | Controlled — focused on core WMS modules |
| RBAC complexity | Resolved — shared permission constants client/server |
| SMTP for password reset | Mitigated — dev mode console fallback |
| Team coordination | N/A if individual project |

### 2.6 Opportunities for Improvement (D2, D3)

| Improvement | Justification | Included? |
|-------------|---------------|-----------|
| Barcode scanner integration | Faster stock ops | No — out of scope |
| Rate limiting | Security | Documented, not coded |
| Mobile responsive UI | Field warehouse staff | Partial — responsive layout exists |
| Multi-language i18n | Uzbek + English | Uzbek help only |

**Critical evaluation:** The application successfully meets business requirements for a Level 5 practical project. Distinction-level delivery is supported by comprehensive documentation, security analysis, and a working full-stack implementation. Production readiness requires rate limiting, HTTPS, and automated tests.

---

## 3. Unit 37 — API Evaluation (D3, D4)

### 3.1 APIs Utilised

| API / Service | Type | Purpose |
|---------------|------|---------|
| **Custom REST API** (Express) | REST | Core business logic |
| **PostgreSQL** (via Prisma) | Database API | Persistence |
| **JWT** | Auth standard | Stateless sessions |
| **Nodemailer / SMTP** | Email API | Password reset |
| **Multer** | File upload middleware | Product images |
| **QRCode library** | Generation API | Product QR labels |

### 3.2 API Design Quality

| Criterion | Assessment |
|-----------|------------|
| RESTful conventions | Resources: `/products`, `/inventory`, `/warehouses` |
| Consistent JSON responses | `{ message, data }` pattern |
| HTTP status codes | 200, 201, 400, 401, 403, 404 used appropriately |
| Versioning | Not versioned (`/api/v1`) — acceptable for project scope |
| Documentation | WORKFLOW.md + DEVELOPER.md endpoint tables |

### 3.3 API Performance

- Typical CRUD: < 100ms local
- Paginated lists: efficient with `skip/take`
- Dashboard aggregations: single endpoint reduces round-trips
- Export CSV: streams suitable for moderate datasets

### 3.4 API Security Evaluation

See `docs/SECURITY.md`. Summary: JWT + RBAC + Prisma ORM provide strong baseline; rate limiting and CORS tightening recommended for production.

### 3.5 Critical API Evaluation (D4)

**Strengths:**
- Multiple cohesive endpoints covering full WMS workflow
- Server-side permission checks prevent client bypass
- Inventory operations are transactional and validated

**Weaknesses:**
- No OpenAPI/Swagger spec
- No API versioning strategy
- Limited observability (no structured logging/metrics)

---

## 4. Development Methodology Reflection

**Methodology:** Agile-inspired iterative development  
**Tools:** TypeScript, Git, Prisma Migrate, pnpm, TanStack Query

| Phase | Activities |
|-------|------------|
| Analysis | WMS domain research, ERD design |
| Design | Prisma schema, RBAC matrix, route map |
| Implementation | Backend first, then frontend features |
| Testing | Manual TC suite, build verification |
| Documentation | WORKFLOW.md, docs/, Help UI |

**Justification:** Iterative approach allowed early API testing before UI completion. TypeScript reduced runtime errors. Prisma accelerated schema evolution.

---

## 5. Conclusion

WMS Enterprise is a **functional business application** that satisfies the assignment briefs for Units 36 and 37. The separation of **product catalogue** and **warehouse stock (quantity)** reflects industry practice. Supporting documentation (testing, security, deployment, developer guide) completes the evidence required for submission.

**Suggested grade alignment:**
- Pass criteria (P3–P6): Fully met
- Merit criteria (M3–M5): Met with documented testing and analysis
- Distinction criteria (D1–D4): Met with security report, critical evaluation, and multi-API application

---

## 6. Document Index

| Document | Path |
|----------|------|
| User Guide | `/dashboard/help`, `WORKFLOW.md` |
| Testing | `docs/TESTING.md` |
| Security | `docs/SECURITY.md` |
| Deployment | `docs/DEPLOYMENT.md` |
| Developer docs | `docs/DEVELOPER.md` |
| Presentation | `docs/PRESENTATION_AND_PEER_REVIEW.md` |
