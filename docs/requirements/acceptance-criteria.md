# Classio Restaurant Management System — Acceptance Criteria (Release 1.0)

**Status:** Phase 0 Deliverable  
**Date:** October 2026  
**Version:** 1.0  
**Scope:** Acceptance Gates and Testable Verification Criteria for the First Release

---

## 1. Public Customer Ordering Website

- [ ] **AC-CUST-01 (Catalog Browsing)**: The customer can browse items organized by category, view item photos, descriptions, and current availability status. Inactive/sold-out items cannot be added to the cart.
- [ ] **AC-CUST-02 (Cart & Snapshots)**: The customer can add items, modify quantities, add item-level instructions, and view updated item subtotals. Line item prices and delivery fees are calculated and locked on the server.
- [ ] **AC-CUST-03 (Fulfillment Selection)**: The customer can toggle between "Takeaway (Self-Pickup)" and "Home Delivery". Delivery requires selecting an admin-configured delivery area, which applies the fixed snapshot delivery fee.
- [ ] **AC-CUST-04 (Guest Checkout & Accounts)**: Checkout can be completed as a guest with contact details (Name, Phone, Address), or via an authenticated customer account.
- [ ] **AC-CUST-05 (Payment Method Selection)**: Customer can select Cash, bKash, Card, Nagad, or Bank Transfer. If a digital method is chosen, clear instructions and a Transaction ID (`trxId`) input field are presented.
- [ ] **AC-CUST-06 (Order Confirmation & Tracking)**: Upon submission, the order displays a secure, non-sequential confirmation reference (UUID/token). The tracking page reflects real-time order and manual payment verification status.
- [ ] **AC-CUST-07 (Bilingual Support)**: The customer website can switch between Bengali (বাংলা) and English seamlessly, maintaining full layout integrity and persistent language preference.

---

## 2. Point of Sale (POS) & Front-of-House

- [ ] **AC-POS-01 (Rapid Order Creation)**: Cashier can create Dine-In (with table number), Takeaway, and Delivery orders within 3 clicks of category and item selection.
- [ ] **AC-POS-02 (Discount Boundary Enforcement)**: Cashier cannot apply a discount exceeding the admin-configured cashier discount threshold without authorized manager elevation.
- [ ] **AC-POS-03 (Payment Recording & Verification)**: Cashier can mark orders as paid via Cash, bKash, Card, Nagad, or Bank Transfer, entering transaction references where applicable.
- [ ] **AC-POS-04 (Insufficient-Stock Alerts)**: POS displays clear warning if an item's ingredients are low or depleted. Overriding the warning requires an explicit prompt and creates an audit entry.
- [ ] **AC-POS-05 (Receipt Generation)**: Printable ticket/receipt view is formatted cleanly for 80mm thermal printers or standard browser print.
- [ ] **AC-POS-06 (Refund Controls)**: Cashier can only issue refunds within the configured threshold; amounts exceeding the threshold require Owner PIN/authorization.

---

## 3. Kitchen Display & Order Queue (KDS)

- [ ] **AC-KIT-01 (Confirmed Orders Only)**: Only orders with `OrderStatus = Confirmed` appear on the kitchen display queue.
- [ ] **AC-KIT-02 (Glanceable Card Details)**: Kitchen cards prominently display elapsed order time (order age), table number / fulfillment type, item quantities, and item-level special requests.
- [ ] **AC-KIT-03 (Status Progression)**: Kitchen staff can advance orders from `Confirmed` → `In Preparation` → `Ready` with a single touch action.
- [ ] **AC-KIT-04 (Role Security Isolation)**: Kitchen accounts cannot navigate to POS sales totals, customer payment details, financial ledgers, or admin settings.
- [ ] **AC-KIT-05 (Leftover & Output Entry)**: Kitchen staff can record daily kitchen output and leftover dishes at shift end.

---

## 4. Recipe Inventory & FIFO Costing

- [ ] **AC-INV-01 (Order Confirmation Deduction)**: When an order transitions to `Confirmed`, recipe ingredient quantities are deducted from active FIFO purchase batches automatically.
- [ ] **AC-INV-02 (Idempotent Stock Deduction)**: Confirmation retries or duplicate network requests never deduct ingredient stock more than once for the same order.
- [ ] **AC-INV-03 (FIFO Batch Depletion)**: Stock is drawn from the oldest active purchase batch first until depleted, then cascades to subsequent batches. Portions calculate COGS based on actual batch costs.
- [ ] **AC-INV-04 (Order Cancellation Safety)**: Cancelling an order does NOT automatically restore ingredients to inventory; a prompt directs staff to conduct a manual physical stock return adjustment.
- [ ] **AC-INV-05 (Wastage & Spoilage Logging)**: Uncooked ingredient spoilage can be recorded with quantity, reason, and actor, properly reducing batch quantities.
- [ ] **AC-INV-06 (Immutable Movement Ledger)**: Every addition or subtraction creates a permanent stock movement entry. Direct, untracked mutations to `currentStock` are prevented.

---

## 5. Purchasing (Bazar), Payables & Supplier Ledger

- [ ] **AC-PUR-01 (Bazar Record Entry)**: Admin can record market purchase bills with date, vendor/market, multi-item line details, quantities, unit prices, bill total, and payment status.
- [ ] **AC-PUR-02 (Bill vs. Payment Separation)**: Recording a purchase bill creates incoming FIFO stock batches and updates the supplier's payable balance without deducting cash from the Cashbook.
- [ ] **AC-PUR-03 (Supplier Payment Disbursement)**: Recording a supplier payment reduces the supplier's due balance and creates a corresponding Cashbook outflow (if paid in cash) or bank/mobile wallet record.
- [ ] **AC-PUR-04 (Supplier Ledger Integrity)**: The supplier profile displays a running statement of all historical bills, payments, and net due balance.

---

## 6. Expenses, Cashbook & Daily Cash Closing

- [ ] **AC-CSH-01 (Expense Categorization)**: Expenses can be logged under approved categories (e.g., Staff Lunch, Petty Cash, Utilities, Supplies) with payment method and recipient.
- [ ] **AC-CSH-02 (Cashbook Cash-Only Isolation)**: The physical Cashbook only tracks movements in physical Cash. Card/bKash/Bank transactions are tracked in their respective settlement accounts.
- [ ] **AC-CSH-03 (Closing Formula Accuracy)**: Daily closing automatically computes expected cash:
  $$\text{Expected} = \text{Opening} + \text{Cash Sales} + \text{Cash Receipts} - \text{Cash Expenses} - \text{Cash Supplier Payments} - \text{Cash Refunds}$$
- [ ] **AC-CSH-04 (Independent Cashier Submission)**: Cashier can submit the final counted cash, shortage/surplus, and notes without requiring live owner pre-approval.
- [ ] **AC-CSH-05 (Immutability & Post-Closing Adjustments)**: Once finalized, a daily closing cannot be edited or deleted. Errors are corrected via linked adjustment records subject to owner approval.

---

## 7. Financial & Operational Reporting

- [ ] **AC-REP-01 (Metric Separation)**: Reports clearly distinguish Gross Sales, Net Sales, Cash In Hand, and Net Profit. No metric is conflated with another.
- [ ] **AC-REP-02 (Time Intervals & Date Boundaries)**: Reports accurately filter by Daily, Monthly, and Yearly intervals respecting the `Asia/Dhaka` timezone.
- [ ] **AC-REP-03 (Sales Breakdown)**: Sales are segmented by Order Type (Dine-in, Takeaway, Delivery) and Payment Method.
- [ ] **AC-REP-04 (COGS & Profit Calculation)**: Gross profit is computed as $\text{Net Sales} - \text{COGS}$ (derived from FIFO ingredient consumption). Operating expenses and wastage are itemized.
- [ ] **AC-REP-05 (Export & Print Verification)**: Report export (CSV/Excel) or print views function without rendering or formatting errors.

---

## 8. Security, RBAC & Audit Trails

- [ ] **AC-SEC-01 (Role Enforcement)**: Endpoints and frontend routes strictly enforce permissions for `Owner`, `Cashier`, and `Kitchen`. Unauthenticated access is blocked.
- [ ] **AC-SEC-02 (Audit Trail Logging)**: All sensitive events (discounts, refunds, payment verifications, stock overrides, stock adjustments, supplier payments, closing adjustments) produce complete audit records.
- [ ] **AC-SEC-03 (Credential Security)**: Passwords hashed with bcrypt; zero secrets or database credentials committed or exposed to the client bundle.
- [ ] **AC-SEC-04 (Rate Limiting & Input Validation)**: Authentication and mutation endpoints implement rate limiting and server-side request sanitization.

---

## 9. Technology & Engineering Constraints

- [ ] **AC-TECH-01 (Database Driver)**: Uses official native MongoDB Node.js driver. **Zero Mongoose dependencies**.
- [ ] **AC-TECH-02 (Stack Compliance)**: Frontend is React + Vite + Tailwind CSS + React Router + Axios. Backend is Node.js + Express.js. **Zero Next.js**.
- [ ] **AC-TECH-03 (Responsive Layouts)**: Verified across mobile (375px+), tablet (768px+), and desktop (1280px+) screens without layout breakage.
- [ ] **AC-TECH-04 (No Placeholders / Dead UI)**: All exposed buttons, forms, and workflows are fully operational with loading, empty, and error feedback states.
