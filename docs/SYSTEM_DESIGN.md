# WMS Enterprise — System Design Document (UML Artefacts)

Pearson BTEC Level 5 Unit 36 — Software Design Document  
All diagrams derived strictly from the implemented source code.

---

## 1. Use Case Diagram

```mermaid
flowchart TB
    subgraph Actors["Actors"]
        Guest((Guest))
        WUser((Warehouse User))
        Manager((Warehouse Manager))
        Admin((Administrator))
    end

    subgraph WMS["WMS Enterprise System"]
        direction TB

        subgraph AuthUC["Authentication"]
            UC01[Register Account]
            UC02[Login]
            UC03[Logout]
            UC04[Request Password Reset]
            UC05[Reset Password]
            UC06[View Profile]
        end

        subgraph DashUC["Dashboard & Help"]
            UC07[View Dashboard Statistics]
            UC08[View Help Guide]
            UC09[Run Onboarding Tutorial]
        end

        subgraph ProdUC["Products"]
            UC10[View Product Catalogue]
            UC11[View Product Detail and QR Code]
            UC12[Create Product]
            UC13[Edit Product]
            UC14[Delete Product]
            UC15[Upload Product Image]
        end

        subgraph InvUC["Inventory & Transactions"]
            UC16[View Inventory Levels]
            UC17[Export Inventory CSV]
            UC18[Stock In]
            UC19[Stock Out]
            UC20[Transfer Stock]
            UC21[Perform Inventory Audit]
            UC22[View Transaction History]
            UC23[Export Transactions CSV]
        end

        subgraph WhUC["Warehouses"]
            UC24[View Warehouses]
            UC25[Create Warehouse]
            UC26[Edit Warehouse]
            UC27[Delete Warehouse]
        end

        subgraph UsrUC["Users"]
            UC28[View Users]
            UC29[Change User Role]
        end
    end

    Guest --> UC01
    Guest --> UC02
    Guest --> UC04
    Guest --> UC05

    WUser --> UC02
    WUser --> UC03
    WUser --> UC06
    WUser --> UC07
    WUser --> UC08
    WUser --> UC09
    WUser --> UC10
    WUser --> UC11
    WUser --> UC16
    WUser --> UC17
    WUser --> UC22
    WUser --> UC23

    Manager --> UC02
    Manager --> UC03
    Manager --> UC06
    Manager --> UC07
    Manager --> UC08
    Manager --> UC09
    Manager --> UC10
    Manager --> UC11
    Manager --> UC12
    Manager --> UC13
    Manager --> UC14
    Manager --> UC15
    Manager --> UC16
    Manager --> UC17
    Manager --> UC18
    Manager --> UC19
    Manager --> UC20
    Manager --> UC21
    Manager --> UC22
    Manager --> UC23
    Manager --> UC24

    Admin --> UC02
    Admin --> UC03
    Admin --> UC06
    Admin --> UC07
    Admin --> UC08
    Admin --> UC09
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
    Admin --> UC19
    Admin --> UC20
    Admin --> UC21
    Admin --> UC22
    Admin --> UC23
    Admin --> UC24
    Admin --> UC25
    Admin --> UC26
    Admin --> UC27
    Admin --> UC28
    Admin --> UC29
```

**Explanation:** This use case diagram identifies four actors mapped to the three implemented roles (`admin`, `manager`, `user`) plus unauthenticated guests. Use cases correspond to actual Next.js routes, UI modules under `client/features/`, and REST endpoints under `server/src/routes/`. Role access reflects `client/config/roles.ts` and Next.js middleware route guards; server-side `requirePermission` is applied to warehouse mutations and all user-management endpoints.

---

## 2. Use Case Descriptions Table

| UC ID | Use Case | Primary Actor | Description | Preconditions | Postconditions | Main Success Flow |
|-------|----------|---------------|-------------|---------------|----------------|-------------------|
| UC-01 | Register Account | Guest | Create a new user account via `/register` | Valid registration form; email not already registered | User record created; JWT access and refresh tokens issued; redirect to dashboard | Submit form → `POST /api/auth/register` → bcrypt hash password → assign role (first user: admin, else default manager) → return tokens → client stores session |
| UC-02 | Login | Guest, all roles | Authenticate via `/login` | Registered account exists | Valid session established; redirect to dashboard or saved redirect URL | Submit credentials → Zod validation → `POST /api/auth/login` → bcrypt verify → issue tokens → `setSession` (localStorage + cookie) → navigate to `/dashboard` |
| UC-03 | Logout | Authenticated user | End session | User is logged in | Tokens cleared; redirect to login | Call `POST /api/auth/logout` → `clearSession` → redirect `/login` |
| UC-04 | Request Password Reset | Guest | Request reset link via `/forgot-password` | Email registered in system | Reset token generated; email sent (or link logged in SMTP dev mode) | Submit email → `POST /api/auth/forgot-password` → generate reset JWT → send via Nodemailer or log to console |
| UC-05 | Reset Password | Guest | Set new password via `/reset-password?token=` | Valid reset token | Password updated; user may login | Submit new password → `POST /api/auth/reset-password` → verify token → bcrypt hash → update user |
| UC-06 | View Profile | Authenticated user | Retrieve current user details | Valid access token | Profile displayed in client state | `GET /api/auth/me` via authenticated client → update auth store |
| UC-07 | View Dashboard Statistics | admin, manager, user | View aggregated stats and charts at `/dashboard` | Authenticated; `dashboard:view` permission | Dashboard widgets and charts rendered | `GET /api/dashboard/stats` → render stat cards, Recharts graphs, low-stock table, recent transactions |
| UC-08 | View Help Guide | admin, manager, user | Read operational documentation at `/dashboard/help` | Authenticated | Help content displayed | Navigate to Help module (`help-guide.tsx`) |
| UC-09 | Run Onboarding Tutorial | admin, manager, user | Interactive guided tour with spotlight highlighting | Authenticated; tour started manually or on first visit | Tour completed or skipped; state persisted in `wms-onboarding` store | `OnboardingTour` navigates routes → highlights `data-tour` elements |
| UC-10 | View Product Catalogue | admin, manager, user | List products with search, filter, pagination | `products:view` permission | Product table displayed | `GET /api/products` with query params → render `ProductList` |
| UC-11 | View Product Detail and QR Code | admin, manager, user | View single product; open QR dialog | Product exists | Detail page and optional QR image shown | `GET /api/products/:id`; `GET /api/products/:id/qrcode` |
| UC-12 | Create Product | admin, manager | Add product via `/dashboard/products/new` | `products:manage`; category exists | Product record created | Form validation (Zod) → optional image upload → `POST /api/products` |
| UC-13 | Edit Product | admin, manager | Update product at `/dashboard/products/[id]/edit` | `products:manage`; product exists | Product updated | `PUT /api/products/:id` |
| UC-14 | Delete Product | admin, manager | Remove product with confirmation dialog | `products:manage`; product exists | Product deleted | `ConfirmDialog` → `DELETE /api/products/:id` |
| UC-15 | Upload Product Image | admin, manager | Upload image during product create/edit | Authenticated; valid image file | Image stored under `/uploads`; URL saved on product | `POST /api/upload/product-image` (Multer) |
| UC-16 | View Inventory Levels | admin, manager, user | View stock per product and warehouse | `inventory:view` | Inventory table displayed; auto-refetch every 15s | `GET /api/inventory` with filters |
| UC-17 | Export Inventory CSV | admin, manager, user | Download inventory as CSV | Authenticated | CSV file downloaded | `GET /api/inventory/export` → client blob download |
| UC-18 | Stock In | admin, manager | Increase warehouse stock for a product | `inventory:manage` | Inventory quantity incremented; IN transaction created | See Activity Diagram §5 |
| UC-19 | Stock Out | admin, manager | Decrease stock with sufficiency check | `inventory:manage`; sufficient quantity | Quantity decremented; OUT transaction created | Form → `POST /api/inventory/remove` |
| UC-20 | Transfer Stock | admin, manager | Move stock between warehouses | `inventory:manage`; sufficient source stock | Source decremented; destination incremented; TRANSFER transactions logged | Form → `POST /api/inventory/transfer` |
| UC-21 | Perform Inventory Audit | admin, manager | Reconcile system count with physical count | `inventory:manage` | Quantity set to actual count; ADJUSTMENT transaction created | Audit page/form → `POST /api/inventory/audit` |
| UC-22 | View Transaction History | admin, manager, user | List all stock movements | `transactions:view` | Filterable paginated transaction table | `GET /api/inventory/transactions` |
| UC-23 | Export Transactions CSV | admin, manager, user | Download transaction history | Authenticated | CSV downloaded | `GET /api/inventory/transactions/export` |
| UC-24 | View Warehouses | admin, manager | List warehouse locations | `warehouses:view` | Warehouse table displayed | `GET /api/warehouses` |
| UC-25 | Create Warehouse | admin | Add warehouse via dialog form | `warehouses:manage` | Warehouse record created | `POST /api/warehouses` (server RBAC) |
| UC-26 | Edit Warehouse | admin | Update warehouse details | `warehouses:manage` | Warehouse updated | `PUT /api/warehouses/:id` |
| UC-27 | Delete Warehouse | admin | Delete warehouse with confirmation dialog | `warehouses:manage` | Warehouse removed if allowed | `ConfirmDialog` → `DELETE /api/warehouses/:id` |
| UC-28 | View Users | admin | List system users at `/dashboard/users` | `users:manage` | User table displayed | `GET /api/users` |
| UC-29 | Change User Role | admin | Assign role to user | `users:manage` | User role updated in database | `PATCH /api/users/:id/role` |

---

## 3. ER Diagram

```mermaid
erDiagram
    Role ||--o{ User : assigns
    User ||--o{ InventoryTransaction : performs
    Category ||--o{ Product : categorises
    Category ||--o{ Category : parent_of
    Product ||--o{ Inventory : stocked_as
    Warehouse ||--o{ Inventory : stores
    Inventory ||--o{ InventoryTransaction : logs
    Product ||--o{ InventoryTransaction : references
    Warehouse ||--o{ InventoryTransaction : references

    Role {
        uuid id PK
        string name UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    User {
        uuid id PK
        string email UK
        string password
        string firstName
        string lastName
        uuid roleId FK
        datetime createdAt
        datetime updatedAt
    }

    Category {
        uuid id PK
        string name UK
        string description
        uuid parentId FK
        datetime createdAt
        datetime updatedAt
    }

    Product {
        uuid id PK
        string sku UK
        string name
        decimal price
        string image
        uuid categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    Warehouse {
        uuid id PK
        string name UK
        string address
        string city
        string country
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Inventory {
        uuid id PK
        uuid productId FK
        uuid warehouseId FK
        int quantity
        int minStockLevel
        datetime createdAt
        datetime updatedAt
    }

    InventoryTransaction {
        uuid id PK
        uuid inventoryId FK
        uuid productId FK
        uuid warehouseId FK
        uuid userId FK
        enum type
        int quantity
        string notes
        datetime createdAt
        datetime updatedAt
    }
```

**Explanation:** The entity-relationship diagram reflects `server/prisma/schema.prisma`. `Product` holds catalogue data only; stock quantity resides in `Inventory`, uniquely constrained by `(productId, warehouseId)`. `InventoryTransaction` records audit events with types `IN`, `OUT`, `TRANSFER`, and `ADJUSTMENT` (Prisma enum `TransactionType`). Self-referential `Category.parentId` supports hierarchical categories.

---

## 4. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Presentation["Presentation Tier — Next.js Client :3001"]
        Browser[Web Browser]
        Pages[App Router Pages]
        Features[Feature Modules]
        UI[Shadcn UI Components]
        State[TanStack Query + Zustand]
        Guards[Middleware + RoleGuard]
        ApiClient[Axios API Service Layer]
    end

    subgraph Application["Application Tier — Express API :3000"]
        Routes[REST Route Modules]
        AuthMW[authMiddleware JWT]
        RBACMW[requirePermission RBAC]
        Controllers[Controllers]
        Services[Services]
        PrismaORM[Prisma Client]
        StaticFiles["Static /uploads"]
        EmailSvc[Nodemailer Email Service]
    end

    subgraph Data["Data Tier"]
        PostgreSQL[(PostgreSQL Database)]
        FileStore[Local uploads Directory]
    end

    Browser --> Pages
    Pages --> Features
    Features --> UI
    Features --> State
    Features --> Guards
    Features --> ApiClient

    ApiClient -->|HTTP JSON REST| Routes
    Routes --> AuthMW
    AuthMW --> RBACMW
    RBACMW --> Controllers
    AuthMW --> Controllers
    Controllers --> Services
    Controllers --> PrismaORM
    Controllers --> EmailSvc
    Routes --> StaticFiles

    PrismaORM --> PostgreSQL
    StaticFiles --> FileStore
```

**Explanation:** WMS Enterprise implements a three-tier architecture. The presentation tier (Next.js 16, React 19) handles UI, client-side validation, route protection, and API communication through a centralised `api` service facade. The application tier (Express 5, TypeScript) exposes REST endpoints, enforces JWT authentication on protected routes, applies RBAC middleware on warehouse and user routes, and executes business logic. The data tier uses PostgreSQL via Prisma ORM, with product images stored on the local filesystem served at `/uploads`.

---

## 5. Inventory Stock In Activity Diagram

```mermaid
flowchart TD
    Start([Start]) --> A[Manager or Admin opens Inventory page]
    A --> B{Has inventory:manage permission?}
    B -->|No| Deny[UI hidden by RoleGuard / route blocked]
    Deny --> End1([End])
    B -->|Yes| C[Click Stock In button]
    C --> D[Stock In dialog opens with StockInForm]
    D --> E[Select Product, Warehouse, Quantity, optional Notes]
    E --> F{Client Zod validation passes?}
    F -->|No| G[Display field errors]
    G --> E
    F -->|Yes| H[POST /api/inventory/add with Bearer token]
    H --> I{JWT valid?}
    I -->|No| J[Return 401 Unauthorized]
    J --> End2([End])
    I -->|Yes| K{productId, warehouseId, quantity present?}
    K -->|No| L[Return 400 Bad Request]
    L --> End3([End])
    K -->|Yes| M{quantity positive integer?}
    M -->|No| N[Return 400 invalid quantity]
    N --> End4([End])
    M -->|Yes| O{Product and Warehouse exist?}
    O -->|No| P[Return 400 validation error]
    P --> End5([End])
    O -->|Yes| Q[Begin Prisma database transaction]
    Q --> R[Upsert Inventory row for productId + warehouseId]
    R --> S[Increment quantity by submitted amount]
    S --> T[Create InventoryTransaction type IN]
    T --> U[Commit transaction]
    U --> V[Return 201 with inventory and transaction]
    V --> W[Client toast success and invalidate queries]
    W --> X[Inventory list and Dashboard refetch]
    X --> End6([End])
```

**Explanation:** This activity diagram traces the implemented Stock In process from the Inventory page (`inventory-list.tsx`, `stock-in-form.tsx`) through client validation (`stockInSchema`) to the `addStock` controller in `inventory.controller.ts`. The server upserts an inventory record for the product–warehouse pair (creating it with quantity 0 if absent), atomically increments quantity, and creates an `IN` transaction within a single Prisma transaction. The client refreshes inventory and dashboard data via TanStack Query invalidation.

---

## 6. Login Process Activity Diagram

```mermaid
flowchart TD
    Start([Start]) --> A[User navigates to /login]
    A --> B[Enter email and password in LoginForm]
    B --> C{React Hook Form + Zod validation?}
    C -->|No| D[Show validation errors]
    D --> B
    C -->|Yes| E[POST /api/auth/login]
    E --> F{email and password provided?}
    F -->|No| G[Return 400 Bad Request]
    G --> H[Client displays error toast]
    H --> End1([End])
    F -->|Yes| I[Lookup User by normalised email]
    I --> J{User found?}
    J -->|No| K[Return 401 Invalid email or password]
    K --> H
    J -->|Yes| L[bcrypt.compare password hash]
    L --> M{Password valid?}
    M -->|No| K
    M -->|Yes| N[Generate accessToken and refreshToken JWT]
    N --> O[Return user profile and tokens]
    O --> P[Client setSession: localStorage tokens + wms_token cookie + wms_role cookie]
    P --> Q[Cache user in TanStack Query]
    Q --> R{redirect query param exists?}
    R -->|Yes| S[Navigate to redirect URL]
    R -->|No| T[Navigate to /dashboard]
    S --> U[Next.js middleware verifies wms_token cookie]
    T --> U
    U --> V{Token present and route permitted for role?}
    V -->|No| W[Redirect to /login or /unauthorized]
    W --> End2([End])
    V -->|Yes| X[Render dashboard layout]
    X --> Y[Subsequent API calls attach Bearer accessToken]
    Y --> Z{Access token expired on API call?}
    Z -->|Yes| AA[Axios interceptor calls POST /api/auth/refresh]
    AA --> AB{Refresh successful?}
    AB -->|Yes| AC[Store new token pair and retry request]
    AB -->|No| AD[destroySession and redirect to login]
    Z -->|No| End3([End])
    AC --> End3
    AD --> End4([End])
```

**Explanation:** The login activity diagram documents the end-to-end authentication flow implemented across `login-form.tsx`, `use-auth.ts`, `auth.controller.ts`, Next.js `middleware.ts`, and the Axios token refresh service. Credentials are validated client-side and server-side; passwords are verified with bcrypt; JWT token pairs are issued and persisted in both localStorage and cookies. Protected dashboard routes require a session cookie, while API calls use Bearer tokens with automatic refresh on expiry.

---

## 7. Component Diagram

```mermaid
flowchart TB
    subgraph ClientApp["Next.js Client Application"]
        subgraph AppLayer["App Router"]
            AuthPages[Auth Pages login register forgot reset]
            DashLayout[Dashboard Layout]
            DashPages[Dashboard Module Pages]
        end

        subgraph FeatureModules["Feature Modules client/features"]
            AuthMod[auth]
            ProductsMod[products]
            InventoryMod[inventory]
            DashboardMod[dashboard]
            WarehousesMod[warehouses]
            UsersMod[users]
            HelpMod[help]
            OnboardingMod[onboarding]
        end

        subgraph SharedClient["Shared Client Infrastructure"]
            LayoutComp[layout components]
            UIComp[ui components Shadcn]
            ConfirmDlg[confirm-dialog]
            ApiFacade[lib/api/api.service]
            HttpFactory[http-client.factory]
            TokenRefresh[token-refresh.service]
            AuthLib[lib/auth session rbac token]
            RoleConfig[config/roles routes]
            Stores[stores auth ui onboarding]
        end

        AuthPages --> AuthMod
        DashPages --> ProductsMod
        DashPages --> InventoryMod
        DashPages --> DashboardMod
        DashPages --> WarehousesMod
        DashPages --> UsersMod
        DashPages --> HelpMod
        DashLayout --> OnboardingMod
        DashLayout --> LayoutComp

        FeatureModules --> ApiFacade
        ApiFacade --> HttpFactory
        HttpFactory --> TokenRefresh
        AuthMod --> AuthLib
        AuthMod --> RoleConfig
        FeatureModules --> Stores
        FeatureModules --> UIComp
        ProductsMod --> ConfirmDlg
        WarehousesMod --> ConfirmDlg
    end

    subgraph ServerApp["Express Server Application"]
        subgraph RouteLayer["Routes server/src/routes"]
            AuthRoutes[auth.routes]
            ProductRoutes[product.routes]
            InventoryRoutes[inventory.routes]
            WarehouseRoutes[warehouse.routes]
            UserRoutes[user.routes]
            DashboardRoutes[dashboard.routes]
            CategoryRoutes[category.routes]
            UploadRoutes[upload.routes]
        end

        subgraph MiddlewareLayer["Middleware"]
            AuthMiddleware[authMiddleware]
            RbacMiddleware[requirePermission]
            UploadMiddleware[productImageUpload Multer]
        end

        subgraph ControllerLayer["Controllers"]
            AuthCtrl[auth.controller]
            ProductCtrl[product.controller]
            InventoryCtrl[inventory.controller]
            WarehouseCtrl[warehouse.controller]
            UserCtrl[user.controller]
            DashboardCtrl[dashboard.controller]
            CategoryCtrl[category.controller]
            UploadCtrl[upload.controller]
        end

        subgraph ServiceLayer["Services"]
            InventorySvc[inventory.service]
            InventoryNotify[inventory-notification.service]
            EmailSvc[email.service]
        end

        PrismaClient[lib/prisma Prisma Client]
        JwtUtil[utils/jwt]
    end

    ApiFacade -->|REST HTTP| RouteLayer
    RouteLayer --> MiddlewareLayer
    MiddlewareLayer --> ControllerLayer
    ControllerLayer --> ServiceLayer
    ControllerLayer --> PrismaClient
    AuthCtrl --> JwtUtil
    AuthCtrl --> EmailSvc
    UploadRoutes --> UploadMiddleware
    UploadMiddleware --> UploadCtrl
```

**Explanation:** The component diagram shows the modular structure of both tiers. The client organises functionality into feature modules that depend on a shared API facade, authentication utilities, and UI components. The server follows a routes–middleware–controllers–services pattern, with Prisma as the sole data access component. Cross-cutting concerns (JWT verification, permission checks, file upload handling) are isolated in middleware modules.

---

## 8. Deployment Diagram

```mermaid
flowchart TB
    subgraph ClientDevice["Client Device"]
        Browser["Web Browser Chrome Edge Firefox"]
    end

    subgraph AppServer["Application Host Server"]
        subgraph FrontendProcess["Node.js Process :3001"]
            NextRuntime["Next.js 16 Runtime"]
            NextBuild["Production Build .next"]
        end

        subgraph BackendProcess["Node.js Process :3000"]
            ExpressRuntime["Express 5 Server dist/index.js"]
            UploadDir["Local Filesystem uploads/"]
        end
    end

    subgraph DatabaseServer["Database Host"]
        PGService["PostgreSQL 15+ Service :5432"]
        PGData["Database wms_enterprise"]
    end

    subgraph ExternalOptional["Optional External Service"]
        SMTP["SMTP Server e.g. Gmail"]
    end

    Browser -->|HTTPS or HTTP localhost:3001| NextRuntime
    NextRuntime --> NextBuild
    Browser -->|REST API localhost:3000| ExpressRuntime
    NextRuntime -->|NEXT_PUBLIC_API_URL| ExpressRuntime

    ExpressRuntime -->|DATABASE_URL Prisma pg adapter| PGService
    PGService --> PGData
    ExpressRuntime --> UploadDir
    Browser -->|GET /uploads/product images| ExpressRuntime

    ExpressRuntime -.->|SMTP_DEV_MODE false password reset| SMTP
```

**Explanation:** The deployment diagram represents the documented local and production deployment topology. The Next.js client and Express API run as separate Node.js processes on ports 3001 and 3000 respectively. PostgreSQL runs as a separate database service connected via Prisma. Product images are stored on the application server's local filesystem and served statically by Express. Email delivery for password reset is optional and configured through environment variables; in development mode (`SMTP_DEV_MODE=true`), reset links are written to the server console instead.

---

## Document Control

| Version | Date | Description |
|---------|------|-------------|
| 1.0 | 2026 | Initial UML artefacts from implemented WMS Enterprise codebase |

**Source references:** `server/prisma/schema.prisma`, `server/src/`, `client/features/`, `client/config/roles.ts`, `client/middleware.ts`, `docs/DEVELOPER.md`, `docs/DEPLOYMENT.md`
