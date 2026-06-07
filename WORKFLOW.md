# Warehouse Management System (WMS) — Workflow, Features & Test Cases

## Topshirish hujjatlari (Submission docs)

| Hujjat | Fayl |
|--------|------|
| Testing (white box + black box) | [`docs/TESTING.md`](docs/TESTING.md) |
| Security / vulnerability report | [`docs/SECURITY.md`](docs/SECURITY.md) |
| Evaluation report | [`docs/EVALUATION.md`](docs/EVALUATION.md) |
| Deployment guide | [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) |
| Developer documentation | [`docs/DEVELOPER.md`](docs/DEVELOPER.md) |
| Presentation & peer review | [`docs/PRESENTATION_AND_PEER_REVIEW.md`](docs/PRESENTATION_AND_PEER_REVIEW.md) |

---

## Tezkor boshlash (Quick Start)

```powershell
# 1. Backend
cd server
npm install
npx prisma migrate deploy
npm run db:seed          # Rollar, demo userlar, mahsulotlar, inventory
npm run dev              # http://localhost:3000

# Demo admin bilan kirish:
# Email: admin@wms.local  |  Parol: Password123!

# 2. Frontend
cd client
pnpm install
pnpm dev                 # http://localhost:3001
```

**Muhim:** Seed dan keyin yoki rol o'zgarganda — **Logout → Login** qiling (permission yangilanadi).

---

## Muammolar va yechimlar

### 1. Product qo'shish/tahrirlash ko'rinmayapti
**Sabab:** `user` roli faqat ko'rish (view) huquqiga ega. Product yaratish uchun `manager` yoki `admin` kerak.

**Yechim (bajarildi):**
- `npm run db:seed` — barcha `user` rolli akkauntlarni `manager` ga ko'taradi
- Yangi ro'yxatdan o'tish — default `manager` roli beriladi
- Birinchi ro'yxatdan o'tgan foydalanuvchi — `admin` roli oladi

```powershell
# Bitta foydalanuvchini admin qilish:
cd server
npm run db:promote -- your@email.com admin
```

### 2. Forgot Password ishlamayapti
**Sabab:** Gmail oddiy parol bilan SMTP ga ruxsat bermaydi (Application-specific password kerak).

**Yechim (bajarildi):** Development rejimida email yuborilmaydi — **server terminalida** reset link chiqadi.

```
========== EMAIL (DEV MODE) ==========
Password reset link:
http://localhost:3001/reset-password?token=...
======================================
```

**Production uchun Gmail sozlash:**
1. Google Account → Security → 2-Step Verification yoqing
2. App passwords → "Mail" uchun yangi parol yarating
3. `server/.env` da `SMTP_PASS` ni shu parol bilan almashtiring

```env
SMTP_DEV_MODE=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
```

### 3. Hydration xatosi (login sahifasida)
**Sabab:** Brauzer kengaytmasi (`heurio-app` va boshqalar) HTML ga element qo'shadi — bu WMS kodi emas.

**Yechim:** Kengaytmani o'chiring yoki incognito rejimda oching. Xato ilovaga ta'sir qilmaydi.

---

## Rollar va huquqlar (RBAC)

| Rol | Huquqlar |
|-----|----------|
| **admin** | Hamma narsa — product, inventory, warehouse, user boshqaruvi |
| **manager** | Product CRUD, inventory boshqaruvi (stock in/out/transfer/audit), ko'rish |
| **user** | Faqat ko'rish — dashboard, products, inventory, transactions |

### Permission ro'yxati

| Permission | Vazifa |
|------------|--------|
| `dashboard:view` | Dashboard ko'rish |
| `products:view` | Product ro'yxati |
| `products:manage` | Product yaratish, tahrirlash, o'chirish |
| `inventory:view` | Inventory ko'rish |
| `inventory:manage` | Stock in/out, transfer, audit |
| `transactions:view` | Tranzaksiya tarixi |
| `warehouses:view` | Omborlar ro'yxati |

---

## Tizim ishlash tartibi (Workflow)

### A. Autentifikatsiya oqimi

```
Register/Login → JWT (access + refresh token) → Cookie + localStorage
       ↓
Dashboard → Middleware (cookie tekshiruvi) → RouteGuard (client RBAC)
       ↓
API so'rovlar → Bearer token → 401 bo'lsa → avtomatik token yangilash
```

1. **Register** (`/register`) — akkaunt yaratish, avtomatik login
2. **Login** (`/login`) — email + parol
3. **Forgot Password** (`/forgot-password`) — dev: link server terminalida
4. **Reset Password** (`/reset-password?token=...`) — yangi parol
5. **Logout** — sessiya tozalash

### B. Product boshqaruvi oqimi

```
Products ro'yxati → Qidiruv/Filtr/Pagination
       ↓
[manager+] Add Product → Form (RHF + Zod) → Rasm yuklash → Saqlash
       ↓
Product detail → QR kod → Tahrirlash / O'chirish
```

**Kerakli shartlar:**
- Kamida 1 ta **category** (seed yaratadi)
- `manager` yoki `admin` roli

### C. Inventory boshqaruvi oqimi

```
Inventory → Real-time yangilanish (15s)
       ↓
Stock In  — yangi mahsulot qo'shish
Stock Out — mavjud zaxiradan chiqarish (yetarli miqdor tekshiruvi)
Transfer  — ombordan omborga ko'chirish
Audit     — fizik sanash vs tizim (ADJUSTMENT)
       ↓
Transactions — barcha harakatlar audit trail
```

**Kerakli shartlar:**
- Kamida 1 ta **warehouse** (seed yaratadi)
- Kamida 1 ta **product**
- `manager` yoki `admin` — stock operatsiyalari uchun

### D. Dashboard oqimi

```
Dashboard → Statistika widgetlari
         → Grafiklar (inventory growth, stock movement, warehouse distribution)
         → Low stock jadvali
         → So'nggi tranzaksiyalar
```

---

## Modullar va funksiyalar

### 1. Auth Module
| Funksiya | Route | API |
|----------|-------|-----|
| Ro'yxatdan o'tish | `/register` | `POST /api/auth/register` |
| Kirish | `/login` | `POST /api/auth/login` |
| Profil | — | `GET /api/auth/me` |
| Token yangilash | — | `POST /api/auth/refresh` |
| Parol tiklash | `/forgot-password` | `POST /api/auth/forgot-password` |
| Yangi parol | `/reset-password` | `POST /api/auth/reset-password` |
| Chiqish | — | `POST /api/auth/logout` |

### 2. Products Module
| Funksiya | Route | API |
|----------|-------|-----|
| Ro'yxat + qidiruv + filtr | `/dashboard/products` | `GET /api/products` |
| Batafsil | `/dashboard/products/[id]` | `GET /api/products/:id` |
| Yaratish | `/dashboard/products/new` | `POST /api/products` |
| Tahrirlash | `/dashboard/products/[id]/edit` | `PUT /api/products/:id` |
| O'chirish | — | `DELETE /api/products/:id` |   
| QR kod | — | `GET /api/products/:id/qrcode` |
| Rasm yuklash | — | `POST /api/upload/product-image` |
| Kategoriyalar | — | `GET /api/categories` |

### 3. Inventory Module
| Funksiya | Route | API |
|----------|-------|-----|
| Zaxira ro'yxati | `/dashboard/inventory` | `GET /api/inventory` |
| Stock In | dialog | `POST /api/inventory/add` |
| Stock Out | dialog | `POST /api/inventory/remove` |
| Transfer | dialog | `POST /api/inventory/transfer` |
| Audit | `/dashboard/inventory/audit` | `POST /api/inventory/audit` |
| Tranzaksiyalar | `/dashboard/transactions` | `GET /api/inventory/transactions` |
| CSV export | — | `GET /api/inventory/export` |
| Omborlar | — | `GET /api/warehouses` |

### 4. Users Module (admin only)
| Funksiya | Route | API |
|----------|-------|-----|
| Foydalanuvchilar ro'yxati | `/dashboard/users` | `GET /api/users` |
| Rol o'zgartirish | — | `PATCH /api/users/:id/role` |
| Rollar ro'yxati | — | `GET /api/users/roles` |

### 5. Warehouses Module
| Funksiya | Route | API |
|----------|-------|-----|
| Ro'yxat | `/dashboard/warehouses` | `GET /api/warehouses` |
| Yaratish | — | `POST /api/warehouses` |
| Tahrirlash | — | `PUT /api/warehouses/:id` |
| O'chirish | — | `DELETE /api/warehouses/:id` |

### 6. Dashboard Module
| Funksiya | Route | API |
|----------|-------|-----|
| Statistika | `/dashboard` | `GET /api/dashboard/stats` |

---

## Test Cases

### TC-AUTH-01: Ro'yxatdan o'tish (Register)
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | `/register` ga boring | Form ochiladi |
| 2 | To'liq ma'lumot kiriting | — |
| 3 | Submit | Dashboard ga yo'naltiriladi |
| 4 | Header da rol tekshiring | `Warehouse Manager` yoki `Administrator` |

### TC-AUTH-02: Login
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Noto'g'ri parol | "Invalid email or password" |
| 2 | To'g'ri ma'lumot | Dashboard ochiladi |

### TC-AUTH-03: Forgot Password (Dev)
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | `/forgot-password` → email kiriting | Muvaffaqiyat toast |
| 2 | Server terminalini tekshiring | Reset link chiqadi |
| 3 | Linkni brauzerda oching | Reset form |
| 4 | Yangi parol kiriting | Login ga yo'naltiriladi |
| 5 | Yangi parol bilan login | Muvaffaqiyat |

### TC-RBAC-01: User roli cheklovi
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | `user` rolida login | Products ko'rinadi |
| 2 | "Add Product" tugmasi | Ko'rinmaydi |
| 3 | `/dashboard/products/new` | `/unauthorized` ga yo'naltiriladi |

### TC-RBAC-02: Manager huquqlari
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | `manager` rolida login | — |
| 2 | "Add Product" tugmasi | Ko'rinadi |
| 3 | Product yaratish | Muvaffaqiyat |
| 4 | Tahrirlash/O'chirish | Ishlaydi |
| 5 | Stock In/Out/Transfer | Ishlaydi |

### TC-PROD-01: Product CRUD
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Yangi product yarating (SKU: TEST-001) | Detail sahifaga o'tadi |
| 2 | Ro'yxatda qidiring "TEST" | Topiladi |
| 3 | Narxni yangilang | O'zgarish saqlanadi |
| 4 | QR kod oching | QR tasvir ko'rinadi |
| 5 | Product o'chiring | Ro'yxatdan yo'qoladi |

### TC-PROD-02: Rasm yuklash
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | JPEG/PNG fayl tanlang (<5MB) | Preview ko'rinadi |
| 2 | Saqlang | Product detail da rasm bor |

### TC-INV-01: Stock In
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Product + Warehouse + Miqdor: 50 | — |
| 2 | Stock In submit | Toast: "Stock added" |
| 3 | Inventory jadvalida | quantity = 50 |

### TC-INV-02: Stock Out (validatsiya)
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Miqdor: 100 (mavjud: 50) | Xato: "Insufficient stock" |
| 2 | Miqdor: 20 | Muvaffaqiyat, quantity = 30 |

### TC-INV-03: Transfer
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Main → North, miqdor: 10 | Muvaffaqiyat |
| 2 | Main Warehouse | quantity kamayadi |
| 3 | North Warehouse | quantity oshadi |
| 4 | Transactions | 2 ta TRANSFER yozuvi |

### TC-INV-04: Audit
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Tizim: 30, Fakt: 25 | Variance: -5 |
| 2 | Submit | ADJUSTMENT tranzaksiya |
| 3 | Inventory | quantity = 25 |

### TC-INV-05: Export
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Inventory → Export CSV | Fayl yuklanadi |
| 2 | Transactions → Export CSV | Fayl yuklanadi |

### TC-DASH-01: Dashboard
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | `/dashboard` oching | Stat widgetlar yuklanadi |
| 2 | Grafiklar | Ma'lumot ko'rsatiladi |
| 3 | Low stock | Threshold dan past mahsulotlar |

### TC-API-01: Token refresh
| Qadam | Harakat | Kutilgan natija |
|-------|---------|-----------------|
| 1 | Login qiling | access + refresh token saqlanadi |
| 2 | 15+ daqiqa kuting yoki token muddati tugasin | API avtomatik yangilaydi |
| 3 | Refresh token yo'q bo'lsa | Login ga yo'naltiriladi |

---

## Portlar va muhit o'zgaruvchilari

| Xizmat | Port | Env |
|--------|------|-----|
| API Server | 3000 | `server/.env` |
| Next.js Client | 3001 | `client/.env.local` |

```env
# server/.env
DATABASE_URL=postgresql://...
JWT_SECRET=...
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
DEFAULT_REGISTER_ROLE=manager
FRONTEND_URL=http://localhost:3001
SMTP_DEV_MODE=true

# client/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## Foydali buyruqlar

```powershell
# Database seed (rollar, kategoriyalar, omborlar)
cd server && npm run db:seed

# Foydalanuvchini admin qilish
cd server && npm run db:promote -- muhsinjonmullajonov975@gmail.com admin

# TypeScript tekshiruv
cd server && npx tsc --noEmit
cd client && pnpm run build
```
