# Classio Restaurant Management System — System Architecture & Context

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Technical Topography, Monorepo Organization, Component Boundaries, and Service Layers

---

## 1. System Context Diagram

```mermaid
graph TD
    subgraph ClientLayer [Client Presentation Layer - React 18 + Vite]
        A[Customer Web Portal\nMobile-first / Guest Checkout]
        B[POS Counter Terminal\nTouch Grid / Table Billing]
        C[Kitchen Display KDS\nReal-time Queue / Output Form]
        D[Admin Management Dashboard\nBazar / Reports / RBAC]
    end

    subgraph GatewayLayer [Security & Routing Boundary]
        E[Reverse Proxy / HTTPS Gateway]
        F[Express Middleware Stack:\nCORS, Helmet, Rate Limiter, Auth JWT]
    end

    subgraph ServiceLayer [Backend Application Core - Node.js + Express]
        G[Auth & Staff Service]
        H[Order & Checkout Service]
        I[POS & Payment Service]
        J[Kitchen Queue Service]
        K[Recipe & Inventory Service\nFIFO Engine]
        L[Bazar & Purchasing Service]
        M[Supplier Ledger Service]
        N[Cashbook & Closing Service]
        O[Financial Reporting Engine]
        P[Audit Log Service]
    end

    subgraph DataLayer [Official Native MongoDB Driver - No Mongoose]
        Q[(MongoDB Atlas Primary Replica Set)]
        R[(Immutable Audit & Ledger Collections)]
    end

    ClientLayer -->|REST API via Axios / HTTPS| GatewayLayer
    GatewayLayer --> ServiceLayer
    ServiceLayer -->|Native MongoClient / ClientSession Transactions| DataLayer
```

---

## 2. Monorepo Repository Structure

The project foundation is structured as a clean, cohesive monorepo separating client and server concerns while sharing architectural documentation and contracts:

```
classio/
├── .gitignore                      # Standard security ignore (.env, node_modules, build)
├── AGENTS.md                       # Master project governance rules
├── Classio_Antigravity_Phase_Prompt_Pack.md # Implementation roadmap
├── README.md                       # Workspace setup & run commands
├── assets/
│   └── logo/                       # Official Classio brand assets (logo.jpeg)
├── docs/
│   ├── requirements/               # Phase 0 specifications & source doc analysis
│   ├── research/                   # Phase 1 competitor research & product strategy
│   ├── design/                     # Phase 2 UI/UX design tokens & wireframes
│   └── architecture/               # Phase 3 technical blueprints & schemas
├── client/                         # Frontend Application (React + Vite + Tailwind CSS)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── assets/                 # SVGs, images, static audio chimes
│       ├── components/             # Reusable UI primitives (Button, Modal, Input, Table)
│       │   ├── common/
│       │   ├── customer/           # FoodCard, CartSheet, AreaSelector, GuestCheckout
│       │   ├── pos/                # TouchGrid, OrderSidebar, DiscountModal
│       │   ├── kitchen/            # KdsCard, ElapsedBadge, OutputForm
│       │   └── admin/              # KpiStatCard, BazarForm, ClosingCard
│       ├── context/                # AuthContext, CartContext, LanguageContext
│       ├── hooks/                  # useAuth, useCart, useLanguage, useApi
│       ├── layouts/                # CustomerLayout, PosLayout, KitchenLayout, AdminLayout
│       ├── pages/                  # Routed views matching information architecture
│       ├── services/               # Centralized Axios API client modules
│       ├── utils/                  # Currency (৳) formatters, timezone converters, validators
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css               # Tailwind directives & design tokens
└── server/                         # Backend Application (Node.js + Express.js)
    ├── package.json
    ├── .env.example                # Config placeholders only (NEVER real credentials)
    ├── src/
    │   ├── config/                 # Env validator, MongoDB connection singleton, constants
    │   │   ├── db.js               # Native MongoClient connection & pool management
    │   │   ├── env.js              # Enforces PORT, MONGO_URI, JWT_SECRET, TZ
    │   │   └── constants.js        # Status enums, role definitions, default limits
    │   ├── middleware/             # Express middlewares
    │   │   ├── auth.js             # JWT verification & req.user attachment
    │   │   ├── rbac.js             # Role enforcement (Owner, Cashier, Kitchen)
    │   │   ├── rateLimiter.js      # Rate limits for login and order checkout
    │   │   ├── validate.js         # Request body validation middleware
    │   │   └── errorHandler.js     # Safe structured error responses
    │   ├── modules/                # Domain Service & Controller modules
    │   │   ├── auth/               # Login, staff profile, password hashing
    │   │   ├── menu/               # Categories, dishes, availability, pricing
    │   │   ├── orders/             # Customer checkout, order lifecycle, tracking tokens
    │   │   ├── pos/                # Counter billing, manual payment verification, refunds
    │   │   ├── kitchen/            # KDS queue, ticket status, kitchen output logs
    │   │   ├── inventory/          # Ingredients, BOM recipes, FIFO deduction engine
    │   │   ├── purchasing/         # Bazar purchase bills, batch creation, vendor items
    │   │   ├── suppliers/          # Supplier ledger, running balances, settlements
    │   │   ├── expenses/           # Operational expense vouchers (OPEX, Launch, Rent)
    │   │   ├── closings/           # Cashier shift close, expected cash math, adjustments
    │   │   ├── reports/            # Daily/Monthly/Yearly aggregation pipelines
    │   │   └── audit/              # Immutable audit logging service
    │   ├── utils/                  # Idempotency helpers, date utils (Asia/Dhaka)
    │   └── server.js               # Express app bootstrap & health checks
```

---

## 3. Technology Stack & Driver Constraint Compliance

- **Frontend**: React 18, Vite, JavaScript (ES Modules), Tailwind CSS, React Router v6, Axios, Lucide React.
  - *No Next.js*.
  - *No TypeScript* (unless explicitly approved by Owner).
- **Backend**: Node.js (v18+ LTS), Express.js (v4.x).
- **Database Driver**: Official Native MongoDB Driver (`mongodb` v6.x).
  - **ZERO Mongoose**. All database operations use `db.collection('...')` with explicit JSON schema validation, native indexes, and native `client.startSession()` transactions.
- **Localization & Timezone**:
  - Currency: `BDT` (৳) formatted with standard South Asian comma separators (`1,23,456.00`).
  - Business Timezone: Default configured to `Asia/Dhaka` (UTC+6). All database records store ISO UTC timestamps (`new Date()`), converted to `Asia/Dhaka` on display and reporting boundaries.

---

## 4. Frontend Route & Component Boundaries

```
[ App.jsx ]
  ├── [ LanguageProvider ] (Manages BN / EN active locale)
  ├── [ AuthProvider ] (Manages staff JWT & active role)
  └── [ CartProvider ] (Manages customer ordering items & area fee snapshot)
       │
       ├── / (Public Customer Layout)
       │    ├── / ────────► Home Hero & Category Showcase
       │    ├── /menu ────► Menu Catalog with Category Pills & FoodCard
       │    ├── /checkout ► 1-Page Checkout with Guest Mode & Area Fee Dropdown
       │    ├── /order/:token ──► Unguessable Order Status Tracker
       │    └── /login ───► Unified Login Modal / Page
       │
       ├── /pos (POS Layout - Protected: Cashier, Owner)
       │    ├── /pos ─────► POS Touch Billing Grid & Active Bill Sidebar
       │    ├── /pos/orders ────► Counter Order History & Manual Payment Verify
       │    └── /pos/closing ───► Cashier Daily Shift Close Form
       │
       ├── /kitchen (Kitchen Layout - Protected: Kitchen, Owner)
       │    ├── /kitchen/queue ──► High-Contrast Real-Time KDS Queue
       │    └── /kitchen/output ─► Daily Output & Leftover Logging Form
       │
       └── /admin (Admin Layout - Protected: Owner)
            ├── /admin/dashboard ──► Operational KPI Overview
            ├── /admin/menu ───────► Dish & Category Management
            ├── /admin/inventory ──► FIFO Ingredient Stock on Hand
            ├── /admin/recipes ────► Bill of Materials (BOM) Editor
            ├── /admin/purchases ──► Bazar Bill Entry (Mirpur Market, etc.)
            ├── /admin/suppliers ──► Supplier Ledgers & Due Balances
            ├── /admin/expenses ───► Operational OPEX & Petty Cash Vouchers
            ├── /admin/closings ───► Immutable Closing History & Adjustments
            ├── /admin/reports ────► True P&L, Sales, and Valuation Reports
            ├── /admin/staff ──────► User Accounts & Permissions
            └── /admin/audit-logs ─► Tamper-evident Audit Records
```

---

## 5. Backend Service Boundaries & Responsibilities

1. **`AuthService`**: Secure authentication, password hashing (`bcrypt`), JWT token issuance, session verification.
2. **`OrderService`**: Customer order ingestion, server-side price validation, delivery fee snapshotting, idempotency locking, non-sequential tracking token creation.
3. **`InventoryService (FIFO Engine)`**: Atomic stock deduction on order confirmation, purchase batch consumption (oldest batch first), wastage logging, stock count reconciliation.
4. **`PurchasingService`**: Bazar record logging, creation of FIFO stock batches with received unit costs, supplier due accumulation.
5. **`SupplierService`**: Supplier profile management, bill vs. payment ledger accounting, running due balance calculation.
6. **`CashbookService`**: Physical drawer cash tracking, cashier shift closing expected cash calculation, shortage/surplus computation, immutable closing adjustment linking.
7. **`ReportService`**: Native MongoDB aggregation pipelines computing Net Sales, FIFO COGS, Gross Profit, OPEX, and cash closing reconciliation.
8. **`AuditService`**: Zero-silent-mutation audit logging for all managerial overrides, discounts, refunds, payment verifications, and closing adjustments.
