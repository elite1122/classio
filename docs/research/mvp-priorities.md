# Classio Restaurant Management System — MVP Priorities & Roadmap

**Status:** Phase 1 Deliverable  
**Date:** October 2026  
**Scope:** MoSCoW Feature Prioritization for Single-Branch First Release vs. Future Expansions

---

## 1. Prioritization Philosophy

In alignment with the Master Project Rules:
- The initial release (**MVP / Release 1.0**) must be a complete, robust, closed-loop restaurant system for a **single physical branch**.
- We prioritize operational and financial integrity over non-essential bells and whistles.
- Features are strictly categorized using the industry-standard **MoSCoW** framework.

---

## 2. MoSCoW Feature Matrix

### 2.1 MUST HAVE (Release 1.0 — Core Operational Foundation)
These features are non-negotiable for launching Classio without operational failure.

| Domain | Feature Code | Description & Acceptance Requirement |
| :--- | :--- | :--- |
| **Ordering** | `M-CUST-01` | Bilingual (Bengali & English) responsive customer ordering website. |
| **Ordering** | `M-CUST-02` | Frictionless Guest Checkout with contact details + optional customer account. |
| **Ordering** | `M-CUST-03` | Fulfillment selector: Takeaway (Self-Pickup) vs. Home Delivery. |
| **Ordering** | `M-CUST-04` | Delivery area selection applying admin-configured fixed delivery fee snapshots. |
| **Ordering** | `M-CUST-05` | Payment method selection: Cash, bKash, Card, Nagad, Bank transfer with manual verification. |
| **Ordering** | `M-CUST-06` | Secure, unguessable order status tracking token (no sequential ID leaks). |
| **POS** | `M-POS-01` | Touch-optimized order entry for Dine-in (Table #), Takeaway, and Delivery. |
| **POS** | `M-POS-02` | Independent order status (`Confirmed`, `Preparing`, etc.) and payment status (`Paid`, etc.). |
| **POS** | `M-POS-03` | Cashier discount enforcement within admin-configured thresholds; override logging. |
| **POS** | `M-POS-04` | Insufficient-stock warnings with audited managerial override. |
| **POS** | `M-POS-05` | Cashier refund workflow with limit enforcement and Owner elevation for excess amounts. |
| **Kitchen** | `M-KIT-01` | Real-time Kitchen Order Queue showing confirmed orders with elapsed time badges. |
| **Kitchen** | `M-KIT-02` | Single-touch status progression (`Confirmed` → `In Preparation` → `Ready`). |
| **Kitchen** | `M-KIT-03` | Daily kitchen output & leftovers logging sheet based on authentic Classio form. |
| **Inventory** | `M-INV-01` | Recipe Bill of Materials (BOM) linking menu dishes to ingredient quantities. |
| **Inventory** | `M-INV-02` | Transactional/idempotent FIFO ingredient deduction triggered at Order Confirmation. |
| **Inventory** | `M-INV-03` | Order cancellation does NOT automatically restore stock; manual adjustment prompt. |
| **Inventory** | `M-INV-04` | Spoilage / wastage recording with reason and actor tracking. |
| **Purchasing** | `M-PUR-01` | Daily Bazar purchase bill recording (Mirpur Market, Chicken, Beverage, Consumables). |
| **Purchasing** | `M-PUR-02` | Strict separation: Purchase bill updates payables/stock; supplier payment disburses cash. |
| **Purchasing** | `M-PUR-03` | Supplier ledger tracking bills, payments, and running net balances. |
| **Cashbook** | `M-CSH-01` | Daily Cash Closing capturing opening cash, cash sales, cash expenses, counted cash, variance. |
| **Cashbook** | `M-CSH-02` | Finalized daily closings are immutable; corrections require linked adjustment records. |
| **Reporting** | `M-REP-01` | Daily, monthly, and yearly reports with strict separation of Sales vs. Cash vs. Profit. |
| **Reporting** | `M-REP-02` | Gross profit calculated as Net Sales minus true FIFO ingredient COGS. |
| **Security** | `M-SEC-01` | Role-Based Access Control (`Owner`, `Cashier`, `Kitchen`) enforced on backend. |
| **Security** | `M-SEC-02` | Tamper-evident Audit Logs for all sensitive overrides, discounts, refunds, and adjustments. |

---

### 2.2 SHOULD HAVE (Release 1.1 — Operational Ergonomics & Polish)
High-value capabilities planned immediately following core launch stabilization.

| Feature Code | Title | Description |
| :--- | :--- | :--- |
| `S-POS-01` | Thermal Receipt CSS View | 80mm ESC/POS formatted receipt layout via browser print dialog. |
| `S-KIT-01` | Kitchen Audio Chime | Gentle audio ping when a new order enters the kitchen queue. |
| `S-REP-01` | CSV / Excel Export | One-click export of sales and bazar ledger reports for external accountant review. |
| `S-INV-01` | Low-Stock Visual Badges | Automated visual badge on ingredient list when remaining stock < minimum par level. |
| `S-CUST-01` | SMS Order Updates | Optional transactional SMS notifications via local SMS gateway for order confirmation. |

---

### 2.3 COULD HAVE (Release 2.0 — Customer Engagement & Growth)
Desirable features deferred to later development cycles once operations are fully stable.

| Feature Code | Title | Description |
| :--- | :--- | :--- |
| `C-CUST-01` | Dine-In Table QR Ordering | Customer scans table QR code to browse and order directly from their smartphone. |
| `C-CUST-02` | Customer Loyalty Points | Earn points on fulfilled orders redeemable for discounts on future meals. |
| `C-PAY-01` | Automated Payment Gateway | Direct API integration with bKash Merchant Checkout or SSLCommerz with auto-capture. |
| `C-INV-01` | Supplier Automated PO Emails | Automated dispatch of purchase orders to suppliers when stock hits reorder point. |

---

### 2.4 WON'T HAVE (Release 1.0 Exclusions — Out of Scope)
Explicitly excluded to protect project focus and delivery speed:

1. **Multi-Branch Hierarchy**: Central warehouse and multi-outlet supply routing (Single physical restaurant branch only).
2. **Third-Party Logistics APIs**: Automated rider dispatch integration with Pathao / Foodpanda / RedX.
3. **Tax / VAT Regulatory Filing**: Excluded from first release.
4. **Third-Party Accounting Sync**: No direct API integration with Tally, QuickBooks, or Xero.
5. **Native Mobile Apps**: Mobile responsiveness provided via optimized web app (PWA-ready); no separate iOS/Android app store builds.

---

## 3. Phase Mapping & Execution Plan

```
Planning (Phases 0-3):
- Phase 0: Requirements & Business Rules (Completed)
- Phase 1: Product Strategy & Competitor Research (Current)
- Phase 2: UI/UX & Visual Identity (Next)
- Phase 3: Technical Architecture & Database Design

Implementation Foundation & Verticals (Phases 4-9):
- Phase 4: Setup & Foundation (Express + React + Tailwind + Mongo Native)
- Phase 5: Customer Ordering Website (Mobile-first, Guest Checkout, Area Fees)
- Phase 6: Admin Panel & POS (Table billing, Cashier limits, Manual verification)
- Phase 7: Kitchen KDS & Recipe Inventory (FIFO batches, Leftovers, Overrides)
- Phase 8: Bazar Purchasing, Supplier Ledger & Cash Closing (Immutable shifts)
- Phase 9: Reports & Analytics (Daily/Monthly/Yearly P&L, Sales vs. Cash)

Quality & Release (Phases 10-11):
- Phase 10: Integration, Security & End-to-End QA
- Phase 11: Production Deployment & Handover
```
