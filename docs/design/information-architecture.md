# Classio Restaurant Management System — Information Architecture & Route Map

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Navigation Trees, URL Route Maps, Hierarchy, and Permission Gates

---

## 1. Global Sitemap & Route Hierarchy

```
                                [ Classio Web Ecosystem ]
                                            │
        ┌───────────────────────────────────┼──────────────────────────────────┐
        ▼                                   ▼                                  ▼
[ Customer Portal ]                 [ Staff / POS ]                    [ Kitchen (KDS) ]
  / (Home)                            /pos (Active Terminal)             /kitchen/queue (Orders)
  /menu (Catalog)                     /pos/orders (Live List)            /kitchen/output (Leftovers)
  /cart (Cart Sheet)                  /pos/verify-payments               /kitchen/history
  /checkout (1-Page)                  /pos/daily-closing
  /order/:orderToken (Tracking)
  /login | /register (Optional)
  /account/orders (History)
                                            │
                                            ▼
                                   [ Admin Management ]
                                     /admin/dashboard (KPIs)
                                     /admin/menu (Categories & Items)
                                     /admin/orders (History & Overrides)
                                     /admin/delivery-zones (Fees & Areas)
                                     /admin/inventory (Stock on Hand)
                                     /admin/recipes (BOM Setup)
                                     /admin/purchases (Bazar Records)
                                     /admin/suppliers (Ledger & Payables)
                                     /admin/expenses (Operational OPEX)
                                     /admin/closings (History & Adjustments)
                                     /admin/reports (P&L, Sales, Batches)
                                     /admin/staff (Accounts & Roles)
                                     /admin/audit-logs (Security Trail)
```

---

## 2. Route Specification & Permission Boundary

| Route Path | View / Module | Primary User | Required Role | Auth Type |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Landing / Hero Showcase | Public Customer | Guest / Customer | None |
| `/menu` | Interactive Food Catalog | Public Customer | Guest / Customer | None |
| `/cart` | Order Staging Sheet | Public Customer | Guest / Customer | None |
| `/checkout` | 1-Page Express Checkout | Public Customer | Guest / Customer | None |
| `/order/:token` | Secure Order Tracker | Public Customer | Guest / Customer | Unguessable Token |
| `/login` | Customer / Staff Login | All | Any | None |
| `/account/orders` | Customer Order History | Customer | Customer | Bearer JWT / Cookie |
| `/pos` | Fast Touch Order Entry | Cashier / Admin | `Cashier`, `Owner` | Staff Session |
| `/pos/orders` | Counter Order Registry | Cashier / Admin | `Cashier`, `Owner` | Staff Session |
| `/pos/closing` | End-of-Day Drawer Close | Cashier / Admin | `Cashier`, `Owner` | Staff Session |
| `/kitchen/queue` | Real-Time KDS Queue | Kitchen Chef | `Kitchen`, `Owner` | Staff Session |
| `/kitchen/output` | Daily Output & Leftovers | Kitchen Chef | `Kitchen`, `Owner` | Staff Session |
| `/admin/dashboard` | Executive KPI Overview | Owner / Manager | `Owner` | Admin Session |
| `/admin/menu` | Menu & Availability | Owner / Manager | `Owner` | Admin Session |
| `/admin/orders` | Global Order Ledger | Owner / Manager | `Owner` | Admin Session |
| `/admin/delivery-zones`| Delivery Area Config | Owner / Manager | `Owner` | Admin Session |
| `/admin/inventory` | FIFO Stock on Hand | Owner / Manager | `Owner` | Admin Session |
| `/admin/recipes` | Recipe BOM Editor | Owner / Manager | `Owner` | Admin Session |
| `/admin/purchases` | Bazar Bill Entry | Owner / Manager | `Owner` | Admin Session |
| `/admin/suppliers` | Supplier Balances | Owner / Manager | `Owner` | Admin Session |
| `/admin/expenses` | Cash & Bank Expenses | Owner / Manager | `Owner` | Admin Session |
| `/admin/closings` | Closings & Adjustments| Owner / Manager | `Owner` | Admin Session |
| `/admin/reports` | Sales & Profit Reports| Owner / Manager | `Owner` | Admin Session |
| `/admin/staff` | Staff Account Admin | Owner / Manager | `Owner` | Admin Session |
| `/admin/audit-logs` | Immutable Audit Trail | Owner / Manager | `Owner` | Admin Session |

---

## 3. Deep-Link Security & Non-Sequential Access

1. **Customer Order Security**:
   - Order status is never accessed via database `_id` or integer sequences (e.g., `/order/1052`).
   - Every order generates a cryptographically secure 128-bit unguessable URL token (`/order/c8f9a2e1-4b7d-4192-9a3d-9d4e5f6a7b8c`).
   - Guest customers can bookmark this link to check preparation and delivery status without revealing any other customer's private information.
2. **Staff Permission Isolation**:
   - Kitchen staff accounts attempting to access `/admin/*` or `/pos/*` receive an immediate `403 Forbidden` response and redirect to `/kitchen/queue`.
   - Cashiers accessing `/admin/reports` or `/admin/staff` receive `403 Forbidden`.
   - All role validations are enforced strictly at the Express API middleware level.
