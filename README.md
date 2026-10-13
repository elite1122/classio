# Classio Restaurant Management System (ক্লাসিও রেস্টুরেন্ট ম্যানেজমেন্ট সিস্টেম)

An integrated, reliable, and production-ready restaurant management system built for Classio Restaurant at Daffodil Smart City, Ashulia, Savar, Dhaka, Bangladesh.

[![Node.js CI](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![React 18](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![MongoDB Driver](https://img.shields.io/badge/MongoDB-Native%20Driver-brightgreen.svg)](https://www.mongodb.com/)
[![Tailwind CSS v3](https://img.shields.io/badge/Tailwind-v3.4-38B2AC.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 1. System Overview

Classio Restaurant Management System unifies the front-of-house customer ordering experience with back-of-house kitchen operations, point-of-sale billing, FIFO recipe inventory deduction, market purchasing, supplier ledgers, and financial shift closings.

### Core Architecture Principles
- **No Mongoose / No Next.js**: Official native MongoDB Node.js driver singleton (`MongoClient`) paired with a client-rendered React + Vite SPA.
- **Physical Cash Isolation**: Physical drawer cash is strictly isolated from digital mobile wallet / bank receipts:
  $$\text{Expected Cash} = \text{Opening Float} + \text{Cash Sales} - \text{Cash Expenses} - \text{Supplier Cash Paid} - \text{Cash Refunds}$$
- **Two-Event Purchasing Principle**: Recording a Bazar bill increments stock assets and logs a supplier payable liability; paying a supplier decreases liabilities and drawer cash only when disbursed in cash.
- **Recipe-Based FIFO Inventory Deduction**: Automatic depletion from the earliest active purchase batches upon order confirmation.
- **Tamper-Evident Closings**: Finalized cashier daily closings are stamped with `isImmutable: true`.
- **Bilingual Interface**: Native Bengali (বাংলা) and English UI across all customer and staff workflows.

---

## 2. Monorepo Structure

```
classio/
├── client/                     # Frontend Application (React 18 + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Reusable UI widgets & modals
│   │   ├── context/            # LanguageContext (BN/EN), CartContext, AuthContext
│   │   ├── layouts/            # CustomerLayout (Header, navigation, footer)
│   │   ├── pages/              # Home, Menu, Checkout, Pos, Kitchen, Admin, Bazar, Suppliers, Closing, Reports
│   │   ├── services/           # Centralized Axios API client & module services
│   │   └── App.jsx             # React Router routing configuration
│   └── .env.example            # Frontend environment variable template
├── server/                     # Backend Application (Node.js + Express.js)
│   ├── src/
│   │   ├── config/             # Native MongoDB driver connection singleton, env validator
│   │   ├── middleware/         # JWT Auth, RBAC, Rate Limiter, Error Handling
│   │   ├── modules/            # Health, Auth, Orders, POS, KDS, Inventory, Bazar, Suppliers, Accounting, Reports
│   │   ├── scripts/            # Database seed script (`seed.js`)
│   │   └── server.js           # Express bootstrap entrypoint
│   ├── test/                   # 7 automated integration test suites (45 tests)
│   └── .env.example            # Backend environment variable template
├── docs/                       # Comprehensive Project Documentation
│   ├── architecture/           # System architecture, DB design, financial model
│   ├── deployment/             # Production deployment, env variables, backup/restore
│   ├── operations/             # Daily ops, cashier closing, inventory, admin, troubleshooting
│   ├── qa/                     # Traceability matrix, test evidence, security review, known issues
│   └── requirements/           # Product requirements (PRD) & business rules
└── README.md                   # Master project README
```

---

## 3. Quick Start Guide

### Prerequisites
- Node.js `v18+` or higher (tested on Node `v20` / `v24`)
- npm `v9+` or higher
- MongoDB Atlas cluster URI (or local MongoDB `v6.0+`)

### Step 1: Clone Repository
```bash
git clone https://github.com/elite1122/classio.git
cd classio
```

### Step 2: Configure & Start Backend
```bash
cd server
npm install

# Create .env from template
cp .env.example .env

# Edit .env with your MongoDB Atlas URI and JWT Secret
# Run database seeder (seeds authentic dishes, zones, staff accounts, BOM recipes)
node src/scripts/seed.js

# Start backend development server (Port 5000)
npm run dev

# Run automated integration test suite (45 tests)
npm test
```

### Step 3: Configure & Start Frontend
```bash
cd ../client
npm install

# Create .env from template
cp .env.example .env

# Start Vite development server (Port 5173)
npm run dev

# Verify production bundle build
npm run build
```

---

## 4. Default Seeded Staff Accounts

When `node src/scripts/seed.js` is executed, the following authentic roles are seeded:

| Role | Username | Password | Permitted Portals |
| :--- | :--- | :--- | :--- |
| **Owner** | `owner` | `Classio@2026` | Full Access across all modules, Settings, and Profit & Loss (P&L) |
| **Cashier** | `cashier` | `Classio@2026` | POS, Order Verification, Bazar Inward, Shift Closing, Sales Reports |
| **Kitchen** | `kitchen` | `Classio@2026` | Kitchen Display System (KDS Queue) & Cooking Bump Controls |

---

## 5. Key Functional Modules

| Module | Route | Key Capabilities |
| :--- | :--- | :--- |
| **Customer Ordering** | `/` & `/menu` | Mobile-first menu catalog, cart, fixed delivery fee zones, guest checkout. |
| **Order Tracking** | `/order/:token` | 128-bit unguessable public tracking tokens with live cooking status. |
| **POS Terminal** | `/pos` | Fast Dine-in (Table #), Takeaway, and Delivery orders; 5% cashier discount cap; change return calculator; receipt preview. |
| **Kitchen Display (KDS)** | `/kitchen` | Real-time queue, live urgency badges (Normal, Warning, Critical), status bump buttons (`Preparing` → `Ready`). |
| **FIFO Recipe Inventory** | `/admin/inventory` | Bill of Materials (BOM) stock deduction, active purchase batches, depletion movements with COGS. |
| **Bazar Procurement** | `/admin/bazar` | Multi-line procurement register, immediate drawer cash settlement or credit bill, auto FIFO batch inwarding. |
| **Supplier Ledger** | `/admin/suppliers` | Two-Event Principle, running due balances, cash/bank payout disbursements with memo tracking. |
| **Daily Shift Closing** | `/pos/closing` | Mathematical drawer cash formula, petty cash expense vouchers, physical counting variance, immutable shift sealing. |
| **Executive Reports** | `/admin/reports` | Daily/Monthly/Yearly sales metrics, channel splits, payment mix, Owner-only P&L statement, CSV exports, printable layout. |

---

## 6. Documentation Directory

- **Deployment**:
  - [Production Deployment Guide](docs/deployment/deployment-guide.md)
  - [Environment Variables Specification](docs/deployment/environment-variables.md)
  - [Backup & Disaster Recovery Guide](docs/deployment/backup-and-restore.md)
- **Operations & Handover**:
  - [Daily Operations Guide](docs/operations/daily-operations-guide.md)
  - [Cashier Shift Closing Guide](docs/operations/cashier-closing-guide.md)
  - [Inventory & Purchasing Guide](docs/operations/inventory-and-purchasing-guide.md)
  - [Admin & Owner Guide](docs/operations/admin-guide.md)
  - [Operational Troubleshooting Guide](docs/operations/troubleshooting.md)
- **Quality Assurance & Architecture**:
  - [Requirements Traceability Matrix](docs/qa/requirements-traceability.md)
  - [Test Results & Evidence (45/45 Passing)](docs/qa/test-results.md)
  - [Security Review & Threat Model](docs/qa/security-review.md)
  - [Known Issues & Deferred Scope](docs/qa/known-issues.md)
  - [System Architecture Specification](docs/architecture/system-architecture.md)
  - [Financial & Inventory Model](docs/architecture/financial-and-inventory-model.md)

---

## 7. License

Copyright © 2026 Classio Restaurant. Developed for single-branch restaurant management at Daffodil Smart City, Ashulia, Savar, Dhaka, Bangladesh.
