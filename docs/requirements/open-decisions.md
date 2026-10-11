# Classio Restaurant Management System — Open Decisions & Blockers

**Status:** Phase 0 Deliverable  
**Date:** October 2026  
**Version:** 1.0  
**Scope:** Policy Decisions, Parameter Approvals, and Operational Clarifications Requiring Owner Sign-Off

---

## 1. Summary of Open Decisions

The following 15 decisions represent deliberate open questions identified during requirements analysis. In accordance with the Master Project Rules, the system will **not invent business rules, financial parameters, or policies**. Each item below presents concrete options, practical trade-offs, and a recommended default for owner consideration.

---

### Decision 1: Default Cashier Discount Limit
- **Context**: Cashiers need flexibility to provide modest discounts or round off bill totals at the POS without escalating every minor request to management.
- **Options**:
  - *Option A*: Maximum 5% or 100 BDT per order (whichever is lower).
  - *Option B*: Maximum 10% or 250 BDT per order.
  - *Option C*: Owner approval required for any discount > 0 (Strict control).
- **Trade-offs**: Option A prevents cash leakage while giving cashiers enough leeway for customer service. Option C slows down POS operations during rush hours.
- **Recommendation**: **Option A** (Configurable in Admin settings; default set to 5% or 100 BDT).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 2: Cashier Refund Limits and Refund Methods
- **Context**: POS cashiers occasionally need to process refunds for order mistakes or cancelled items before or after payment.
- **Options**:
  - *Option A*: Cashiers may refund up to 300 BDT in original payment method without manager approval; amounts > 300 BDT require Owner/Admin pin/authorization.
  - *Option B*: Cashiers cannot issue refunds; all refunds require Owner authorization.
  - *Option C*: Cashiers can refund any order on the same calendar day up to 1,000 BDT.
- **Trade-offs**: Unrestricted refunds create theft risks; zero refund authority causes customer dissatisfaction during line delays.
- **Recommendation**: **Option A** (Threshold configurable in Admin settings; default 300 BDT; refund disbursed via the same channel paid).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 3: Authorization for Stock & Closing Adjustments
- **Context**: When physical stock discrepancies are counted or daily closing variances are corrected, who has permission to create and approve adjustment records?
- **Options**:
  - *Option A*: Cashier can submit an adjustment proposal, but only Owner/Admin can approve and commit the adjustment.
  - *Option B*: Owner/Admin alone can create and commit adjustments directly.
  - *Option C*: Cashier can commit stock adjustments up to 500 BDT value, Owner for larger amounts.
- **Trade-offs**: Option A provides a two-person review rule, preventing single-point tampering.
- **Recommendation**: **Option A** (Cashier can draft adjustment with reason; Owner approval required to apply financial/closing changes).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 4: Negative Stock Policy upon Insufficient-Stock Override
- **Context**: When an ingredient is physically present in the kitchen (e.g., received in the morning bazar but not yet entered into the software), a confirmed order might trigger an insufficient-stock alert.
- **Options**:
  - *Option A (Allow Negative)*: Authorized override allows stock quantity to drop below zero (e.g., -2.5 kg). When the purchase bill is subsequently logged, stock reconciles back upward.
  - *Option B (Strict Floor at Zero)*: Stock deduction is clamped at 0, and an "Unmatched Consumption / Inventory Deficit" variance record is logged.
  - *Option C (Hard Block)*: No order can be confirmed under any circumstances if ingredients are technically zero in the system.
- **Trade-offs**: Option C disrupts restaurant operations if bazar data entry lags behind cooking. Option A provides accurate physical reality reflection but requires strict batch reconciliation upon retroactive receipt.
- **Recommendation**: **Option A** with strict audit logging (`OVERRIDE_ALLOW_NEGATIVE_STOCK`) and an alert banner in Admin indicating pending unrecorded bazar bills.
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 5: Recipe Units, Conversions, and Versioning
- **Context**: Recipes consume ingredients in varying units (e.g., grams vs. kilograms, ml vs. liters, pieces). Over time, menu item portioning or ingredient suppliers may change.
- **Options**:
  - *Option A*: Standardized base units (Weight in grams, Volume in milliliters, Count in pieces) with a built-in conversion engine; immutable recipe versioning (orders snapshot the recipe version active at confirmation).
  - *Option B*: Fixed single unit per ingredient (no automatic conversions) and live recipe updates without historical version snapshots.
- **Trade-offs**: Option B risks corrupting past order COGS calculations when recipe recipes are modified. Option A guarantees historical financial integrity.
- **Recommendation**: **Option A** (Grams/ML/Pieces base units with recipe effective-date / version snapshots).
- **Status**: *PENDING OWNER APPROVAL* (Also requires actual recipe data sheet from owner).

---

### Decision 6: Policy for Customer Orders Outside Configured Delivery Areas
- **Context**: A customer on the ordering website enters an address or location that does not match any admin-configured delivery zone.
- **Options**:
  - *Option A*: Strict block: checkout displays a friendly notice "We do not currently deliver to this area. Please choose Pick-up or select an eligible area."
  - *Option B*: Allow order placement as "Custom Delivery Quote Pending", requiring cashier to phone customer and set a custom fee.
- **Trade-offs**: Option B introduces manual phone workflows and pricing unpredictability. Option A provides a clean, predictable self-service experience.
- **Recommendation**: **Option A** (Clear notification and fallback option to self-pickup).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 7: Partial Payments & Running Customer Balances
- **Context**: Does Classio allow customers to pay partially at the counter or take food on credit/due?
- **Options**:
  - *Option A*: Strict full payment required. Every completed order must be 100% paid before fulfillment.
  - *Option B*: Partial payments permitted for regular VIP customers, creating customer ledger receivables.
- **Trade-offs**: Allowing customer credit complicates POS operations and cashier closing reconciliation in the initial release.
- **Recommendation**: **Option A** for First Release (Full payment required per order. Supplier balances exist, but customer credit/due is deferred).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 8: Non-Cash Settlement Timing (bKash / Card / Bank)
- **Context**: Digital payments (bKash personal/merchant send-money, POS card swipe, bank transfer) take time to clear into the restaurant bank account or incur gateway processing fees.
- **Options**:
  - *Option A*: Record payment as `Paid` upon cashier visual verification of transaction ID (TrxID) / card slip, maintaining separate balances for Cash, bKash, Card, and Bank in the financial ledger.
  - *Option B*: Introduce multi-stage settlement (Pending Verification → Verified → Settled in Bank).
- **Trade-offs**: Option B is overly complex for a single-branch restaurant in release 1.
- **Recommendation**: **Option A** (Manual verification marks payment `Paid` into its respective channel account: `Account:bKash`, `Account:Card`, etc., keeping cash closing strictly isolated to physical cash).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 9: Accounting Definitions for COGS, Wastage, and Profit/Loss
- **Context**: How should unsold cooked leftovers, raw ingredient spoilage, and operational expenses interact in financial reports?
- **Options**:
  - *Option A*: 
    - $\text{COGS} = \text{FIFO cost of ingredients in fulfilled sales}$.
    - $\text{Gross Profit} = \text{Net Sales} - \text{COGS}$.
    - Wastage/Spoilage reported as separate operational loss line item.
    - $\text{Net Profit} = \text{Gross Profit} - \text{Wastage} - \text{Operating Expenses}$.
  - *Option B*: Simple Cash Flow (Sales minus all cash purchases and expenses).
- **Trade-offs**: Option B violates basic financial integrity rules (mistaking cash flow for profitability and ignoring unsold inventory value).
- **Recommendation**: **Option A** (Standard accrual-basis restaurant managerial accounting).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 10: Role Structure — Dedicated Inventory Manager vs. Admin
- **Context**: In some restaurants, a storekeeper or inventory manager logs market bazar bills and stock adjustments without having full access to user accounts or company financial totals.
- **Options**:
  - *Option A*: Keep initial 3 roles only (`Owner/Admin`, `Cashier`, `Kitchen`). Owner/Admin handles bazar entry and supplier payments.
  - *Option B*: Add an optional 4th role (`Inventory Manager`) with access to inventory, bazar bills, and stock adjustments, but restricted from financial profit reports and user management.
- **Trade-offs**: Option A is simpler for a single branch. Option B enables role separation if owner delegates storekeeping.
- **Recommendation**: Design system architecture to support `Inventory Manager` modularly, but default to the 3 approved roles (`Owner`, `Cashier`, `Kitchen`) for Phase 4 foundation.
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 11: Confirmation of Currency and Timezone
- **Context**: Operating currency and system date/time formatting.
- **Proposed Assumptions**: Currency = Bangladeshi Taka (`BDT`, symbol `৳`), Timezone = `Asia/Dhaka` (UTC+6).
- **Recommendation**: Confirm BDT and `Asia/Dhaka` as active system defaults while retaining modular configuration in `.env` / system settings.
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 12: Source Document Interpretation — Ambiguous Category "Launch"
- **Context**: The source document "CLASSIO BAZAR INVENTORY" contains operational expenditure categories including an item labeled "launch".
- **Analysis**: In Bangladeshi restaurant and commercial contexts, "launch" (লঞ্চ / লাঞ্চ) almost invariably refers to staff meal / lunch allowance (লাঞ্চ খরচ), or alternatively transport/ferry transit ("launch ghat").
- **Options**:
  - *Option A*: Treat as "Staff Lunch / Meals" (লাঞ্চ খরচ) under Operating Expenses.
  - *Option B*: Treat as "Logistics / Transport" (লঞ্চ / যাতায়াত).
- **Recommendation**: Confirm intended meaning with Owner; classify as "Staff Lunch / Meals" pending confirmation.
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 13: Source Document Interpretation — "Cash Received"
- **Context**: Source records list entries for "Cash Received".
- **Analysis**: If "Cash Received" represents daily sales collection, counting it separately from POS sales entries would double-count revenue.
- **Options**:
  - *Option A*: "Cash Received" represents external owner capital injection / float / petty cash replenishment (Non-sales inflow).
  - *Option B*: "Cash Received" was a manual pre-system tally of daily drawer cash sales.
- **Recommendation**: Treat "Cash Received" in the new system as **Non-Sales Cash Inflow** (Owner Capital / Cash Injection) to prevent double-counting POS sales.
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 14: Receipt Printer Hardware & Formatting Requirements
- **Context**: POS receipt printing at the counter and kitchen order tickets.
- **Options**:
  - *Option A*: Standard 80mm thermal receipt printer web format (Window print dialog / CSS `@media print`).
  - *Option B*: 58mm compact thermal receipt format.
  - *Option C*: Direct ESC/POS raw socket printing (requires local driver daemon).
- **Recommendation**: **Option A** (Standard 80mm responsive print layout via browser print dialog; broad hardware compatibility without custom native drivers).
- **Status**: *PENDING OWNER APPROVAL*

---

### Decision 15: Operational Backup Retention & Strategy
- **Context**: Frequency and retention schedule for MongoDB Atlas backups and audit log archival.
- **Options**:
  - *Option A*: Daily automated snapshots retained for 30 days; audit logs retained indefinitely.
  - *Option B*: Weekly snapshots retained for 90 days.
- **Recommendation**: **Option A** (Standard production cloud database policy).
- **Status**: *PENDING OWNER APPROVAL*
