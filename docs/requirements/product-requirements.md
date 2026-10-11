# Classio Restaurant Management System — Product Requirements Document (PRD)

**Status:** Phase 0 Deliverable  
**Date:** October 2026  
**Version:** 1.0  
**Scope:** Single Physical Restaurant Branch (First Release)

---

## 1. Executive Summary & Business Goals

### 1.1 Product Mission
Classio Restaurant Management System is an integrated, end-to-end operational software platform designed for a single physical restaurant branch. The system connects digital customer ordering, multi-channel Point of Sale (POS), kitchen queue execution, recipe-driven FIFO ingredient inventory, market purchasing (Bazar records), supplier ledgers, expense tracking, daily cashier cash closing, and financial reporting into a unified system.

### 1.2 Target Users & Roles
- **Customers**: Dine-in, pickup, and delivery customers browsing the menu, placing orders, choosing delivery areas, and tracking manual payment statuses.
- **Cashier / POS Operator**: Fast front-of-house order entry (dine-in, takeaway, delivery), payment logging, cashier discounts, manual payment verification, receipt issuance, and end-of-day cash closing.
- **Kitchen Staff / Chef**: Real-time kitchen display view of confirmed orders, prep statuses, recipe execution, and kitchen output/leftover recording.
- **Restaurant Owner / Admin**: System configuration, menu management, delivery area and fee settings, staff role management, supplier ledger oversight, purchase records, expense classification, inventory oversight, closing adjustments, and financial reporting.

---

## 2. Requirement Classification Framework

Every requirement in this document and related documentation is strictly classified into one of four standard tiers:
1. **[APPROVED] Owner-Approved Requirement**: Explicitly approved in the master project charter.
2. **[ASSUMPTION] Proposed Assumption (Requires Confirmation)**: Sensible technical/operational assumption adopted for consistency, pending owner confirmation.
3. **[OPEN DECISION] Open Decision / Blocker**: Unresolved policy or parameter requiring explicit owner approval before implementation.
4. **[OUT OF SCOPE] Out of Scope (First Release)**: Deferred to future versions.

---

## 3. Scope Decomposition by Functional Domain

### 3.1 Public Customer-Facing Ordering Website
- **[APPROVED]** Responsive web interface supporting desktop, tablet, and mobile devices.
- **[APPROVED]** Bilingual interface: Bengali (বাংলা) and English (EN) with seamless switching without page reload.
- **[APPROVED]** Food menu browsing by category, search, item detail, pricing display, and availability indicator.
- **[APPROVED]** Guest checkout without mandatory registration, plus optional customer account creation/login.
- **[APPROVED]** Fulfillment type selection: Pick-up (takeaway) or Home Delivery.
- **[APPROVED]** Delivery area selection from admin-configured areas, applying a fixed delivery fee snapshot to the order.
- **[APPROVED]** Shopping cart supporting item additions, quantity modifications, removals, order notes, and server-validated totals.
- **[APPROVED]** Payment method selection: Cash on Delivery/Pickup, bKash, Card, Nagad, Bank Transfer.
- **[APPROVED]** Display clear manual payment verification instructions and pending verification status (real-time automated gateway integration is out of scope).
- **[APPROVED]** Secure order confirmation screen with unguessable order token/reference (never sequential database IDs).
- **[APPROVED]** Protected order status/tracking page accessible via secure reference token or authenticated customer account.
- **[ASSUMPTION]** Delivery estimated time window displayed as a general guideline (e.g., 30–45 mins).
- **[OPEN DECISION]** Exact handling of customer delivery requests outside configured delivery areas (Strict rejection vs. Manual review/call-in option).
- **[OUT OF SCOPE]** Automated third-party rider integration (Pathao/Foodpanda/Steadfast API).
- **[OUT OF SCOPE]** Online payment gateway auto-capture (SSLCommerz, bKash merchant webhook auto-settlement).

### 3.2 Point of Sale (POS) & Front-of-House
- **[APPROVED]** Rapid, touch-friendly POS interface for Cashier/Admin.
- **[APPROVED]** Order creation across three distinct channels:
  1. Dine-In (with table identifier/number).
  2. Takeaway / Counter Pickup.
  3. Direct Phone/Counter Delivery.
- **[APPROVED]** Fast category switching, item search, quantity increments/decrements, item-level notes (cooking instructions).
- **[APPROVED]** Manual discount capability subject to admin-configured cashier discount limit.
- **[APPROVED]** Payment method assignment: Cash, bKash, Card, Nagad, Bank transfer.
- **[APPROVED]** Independent handling of `OrderStatus` (e.g., Confirmed, In Preparation, Ready, Fulfilled, Cancelled) and `PaymentStatus` (e.g., Unpaid, Verification Pending, Paid, Refunded).
- **[APPROVED]** Print-friendly receipt/ticket generation.
- **[APPROVED]** Insufficient-stock warnings during order entry, with audited override for authorized staff.
- **[APPROVED]** Cashier refunds within a configurable limit; refunds exceeding the limit require Owner approval.
- **[APPROVED]** Order cancellation does NOT automatically restore ingredient stock; requires manual stock adjustment.
- **[ASSUMPTION]** POS works on standard modern browser devices (touchscreen tablets or POS PC terminals).
- **[OPEN DECISION]** Thermal receipt paper width specification (80mm vs. 58mm) and physical ESC/POS hardware requirements.
- **[OPEN DECISION]** Exact default cashier discount percentage limit and refund limit.
- **[OPEN DECISION]** Whether partial payments / split payments (e.g., part Cash, part bKash) are permitted at checkout.

### 3.3 Kitchen Display & Order Queue (KDS)
- **[APPROVED]** Real-time order queue displaying confirmed orders awaiting preparation.
- **[APPROVED]** High-contrast, glanceable order cards displaying elapsed time (order age), order type (Dine-in/Takeaway/Delivery), items, quantities, and item notes.
- **[APPROVED]** Single-click state transitions (e.g., Queued → Preparing → Ready).
- **[APPROVED]** Idempotent state transitions preventing duplicate kitchen ticket processing or repeated triggers.
- **[APPROVED]** Role-based isolation preventing kitchen staff from accessing financial data, customer accounts, or admin settings.
- **[APPROVED]** Kitchen output recording and leftover recording based on Classio kitchen operations.
- **[APPROVED]** Kitchen output and leftover recording based on authentic Classio form: tracking items, portions, notes, and performance indicators ("Matha Nosto" top sellers vs. "Ghumonto" slow movers) as verified in `docs/requirements/source-documents-analysis.md`.

### 3.4 Recipe Inventory & FIFO Costing
- **[APPROVED]** Ingredient catalogue with standardized storage units, minimum reorder thresholds, and current stock-on-hand.
- **[APPROVED]** Bill of Materials (Recipe) mapping per menu item, specifying ingredients and quantities consumed per portion.
- **[APPROVED]** Exact point of stock deduction: Automatically deducted at **Order Confirmation**.
- **[APPROVED]** First-In, First-Out (FIFO) stock valuation and batch consumption linked to purchase batches.
- **[APPROVED]** Immutable inventory movement ledger recording:
  - Purchase receipt
  - Recipe deduction on order confirmation
  - Wastage / spoilage
  - Kitchen output / leftover intake
  - Manual discrepancy adjustments
- **[APPROVED]** Prevention of duplicate stock deductions using transactional and idempotency controls.
- **[APPROVED]** Insufficient stock override must be explicitly authorized and recorded with actor, timestamp, and justification in audit logs.
- **[OPEN DECISION]** Whether stock is permitted to go into negative numbers upon override, or clamped at zero with a variance alert.
- **[OPEN DECISION]** Unit conversion matrix (e.g., kg to grams, liters to ml, count/pieces) and recipe versioning policy when recipe changes over time.

### 3.5 Purchasing (Bazar), Supplier Ledger & Payables
- **[APPROVED]** Recording daily market/vendor purchases (Bazar records): date, vendor/market, items, quantities, unit prices, bill total, previous due, paid amount, and remaining due.
- **[APPROVED]** Strict separation between recording a Purchase Bill and recording a Supplier Payment (recording a bill increases liability/stock, not cash spent).
- **[APPROVED]** Supplier ledger maintaining supplier profiles, purchase bills, payment disbursements, and running net balance.
- **[APPROVED]** Creation of FIFO purchase batches upon purchase receipt to establish accurate cost basis for inventory.
- **[APPROVED]** Bazar inventory recording based on authentic Classio fields: Market/Vendor, Quantity, Today's Bill, Previous Due, Total, Bill, Paid, Remaining Due, opening cash tracking (Previous Day Cash, Petty Cash), and payment method settlement (Card, bKash, Cash) as verified in `docs/requirements/source-documents-analysis.md`.
- **[OPEN DECISION]** Supplier payment terms: Can payments be made against specific purchase bills or strictly as running account balance credits?

### 3.6 Cashbook, Expenses & Daily Cash Closing
- **[APPROVED]** Cashbook tracking all physical cash inflows and outflows.
- **[APPROVED]** Expense entry recording category, description, amount, payment method, actor, and reference.
- **[APPROVED]** Distinct handling of non-expense cash received (e.g., capital injection, loan repayment) vs. sales revenue.
- **[APPROVED]** End-of-day Cashier Closing capturing:
  1. Opening cash
  2. Cash sales receipts
  3. Cash expense payments
  4. Cash supplier payments
  5. Cash refunds disbursed
  6. Calculated expected closing cash
  7. Actual counted cash
  8. Cash shortage or surplus
  9. Reason / explanation notes
  10. Cashier identifier and closing timestamp
- **[APPROVED]** Cashier can finalize closing without mandatory owner pre-approval to prevent closing bottlenecks.
- **[APPROVED]** Finalized daily closings are **immutable**. Corrections must be recorded as separate adjustment entries referencing the original closing.
- **[OPEN DECISION]** Who is authorized to create and approve post-closing adjustment entries (Owner only vs. Admin).
- **[OPEN DECISION]** Standard expense categories approval.

### 3.7 Financial & Operational Reporting
- **[APPROVED]** Standard reporting intervals: Daily, Monthly, and Yearly.
- **[APPROVED]** Sales analytics segmented by order type (Dine-in, Takeaway, Delivery) and payment method.
- **[APPROVED]** Clear metric separation: Sales Revenue ≠ Cash Balance ≠ Net Profit.
- **[APPROVED]** Gross sales, discounts, refunds, and Net Sales calculations.
- **[APPROVED]** Inventory valuation report based on FIFO remaining purchase batches.
- **[APPROVED]** Cash closing variance and cashbook reconciliation report.
- **[APPROVED]** Supplier outstanding dues and payment summary.
- **[ASSUMPTION]** Currency is Bangladeshi Taka (BDT, ৳) and business timezone is `Asia/Dhaka` (both configurable).
- **[OPEN DECISION]** Profit & Loss accounting policy: Exact definitions for Cost of Goods Sold (COGS), treatment of inventory wastage/spoilage, and operational overhead deductions.

### 3.8 Security, Roles & Administrative Control
- **[APPROVED]** Role-Based Access Control (RBAC) with initial roles:
  1. `Owner / Admin`: Full administrative, operational, financial, and configuration authority.
  2. `Cashier`: POS sales, order tracking, manual payment verification, receipt issuance, expense entry, and daily closing.
  3. `Kitchen`: Order queue view, ticket status progression, kitchen output/leftover recording.
- **[APPROVED]** Tamper-evident Audit Log recording security events, discounts, refunds, payment verifications, stock overrides, stock adjustments, supplier payments, and closing adjustments.
- **[APPROVED]** Server-side authentication and session management; rate limiting on sensitive and authentication endpoints.
- **[APPROVED]** Protection against OWASP Top 10 vulnerabilities (NoSQL injection, Broken Object Level Authorization, IDOR, sensitive data leakage).
- **[ASSUMPTION]** Optional `Customer` role for self-service order tracking and profile history.
- **[OPEN DECISION]** Whether a distinct `Inventory Manager` role is required or managed under Admin.

---

## 4. First Release Exclusions (Out of Scope)
1. **Multi-Branch / Multi-Location Management**: Single branch only.
2. **Third-Party Automated Payment Gateways**: No automated SSLCommerz/bKash checkout API integrations; all non-cash payments verified manually.
3. **Third-Party Logistics / Delivery Rider APIs**: No automated dispatch to Pathao, Foodpanda, RedX, etc.
4. **Tax / VAT Calculation & Invoicing**: Excluded from first release.
5. **Customer Loyalty Points & Digital Gift Cards**: Excluded from first release.
6. **Mobile Native Apps**: Responsive Web Application (PWA-ready) only.
7. **Automated Accounting Software Sync**: No direct integration with QuickBooks, Tally, or Xero.
