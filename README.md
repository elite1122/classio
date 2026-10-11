# Classio Restaurant Management System

An integrated, reliable restaurant management system designed for a single physical restaurant branch in Bangladesh.

## Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS (v3), React Router v6, Axios, Lucide React.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB Atlas with the official native MongoDB Node.js driver (**Zero Mongoose**).

---

## Monorepo Project Structure
```
classio/
├── client/                     # Frontend Application (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Reusable UI primitives and domain widgets
│   │   ├── context/            # LanguageContext (BN/EN), CartContext, AuthContext
│   │   ├── layouts/            # CustomerLayout, PosLayout, KitchenLayout
│   │   ├── pages/              # HomePage, MenuPage, CheckoutPage, TrackingPage
│   │   ├── services/           # Axios API client singleton
│   │   └── App.jsx             # React Router routing tree
├── server/                     # Backend Application (Node.js + Express.js)
│   ├── src/
│   │   ├── config/             # Native MongoDB driver connection, Env validator
│   │   ├── middleware/         # Auth, RBAC, Rate Limiter, Error handling
│   │   ├── modules/            # Health, Auth, Orders, POS, KDS, Inventory, Bazar
│   │   └── server.js           # Express bootstrap entrypoint
│   └── test/                   # Integration and health tests
├── docs/                       # Architecture, PRD, Business Rules, Design System
└── assets/                     # Brand identity and logo assets
```

---

## Getting Started

### Prerequisites
- Node.js `v18+` or higher (tested on Node `v24`)
- npm `v9+` or higher (tested on npm `v11`)

### 1. Backend Server Setup
```bash
cd server
npm install
cp .env.example .env
# Update .env with your MongoDB Atlas URI when available
npm run dev   # Starts development server on port 5000
npm test      # Runs automated backend integration tests
```

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev   # Starts Vite development server at http://localhost:5173
npm run build # Validates production bundle build
```

---

## Key Functional Modules
1. **Public Customer Ordering Website**: Bilingual (বাংলা & English) mobile-first menu browsing, instant guest checkout, and fixed delivery area fee snapshotting.
2. **Point of Sale (POS)**: Rapid touch interface for Dine-in (Table #), Takeaway, and Delivery orders with cashier discount limits.
3. **Kitchen Display System (KDS)**: Real-time ticket queue with color-coded elapsed timers and daily kitchen output / leftover sheets.
4. **FIFO Inventory & Costing**: Recipe Bill of Materials (BOM) deduction at Order Confirmation, purchase batches, and wastage write-offs.
5. **Bazar Purchasing & Supplier Ledger**: Mirpur Market purchase records, supplier running due balances, and drawer cash payment separation.
6. **Cashier Daily Closing**: End-of-day immutable cash closing with expected cash calculation, actual counted cash, and variance logging.
7. **Accrual Financial Reporting**: Clear metric separation: Sales Revenue $\neq$ Drawer Cash $\neq$ Accrual Net Profit.
