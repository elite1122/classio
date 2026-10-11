# Classio Restaurant Management System — Customer & Staff Journeys

**Status:** Phase 1 Deliverable  
**Date:** October 2026  
**Scope:** End-to-End User Journeys, Operational Touchpoints, and Friction Mitigation

---

## 1. Customer Journeys

### 1.1 Home Delivery Customer Journey
```
[1. Discovery & Landing]
  │ Customer opens Classio web app (via QR, social media, or search).
  │ Sees appetizing food photos, brand mascot, and "Order Now" banner.
  │ Selects language (Bengali বাংলা / English).
  ▼
[2. Menu Exploration & Cart]
  │ Toggles fulfillment to "Home Delivery".
  │ Filters by category (Soups, Burgers, Pastas, Chicken Platters).
  │ Sees real-time dish availability and badges ("Matha Nosto" top sellers).
  │ Adds "Chicken Shawarma" and "Baked Pasta" to cart with special notes ("Less spicy").
  ▼
[3. Checkout & Frictionless Guest Mode]
  │ Clicks "Proceed to Checkout".
  │ System defaults to Guest Checkout (no password barrier).
  │ Selects Delivery Area from configured dropdown (e.g., "Mirpur-10" / "Pallabi").
  │ Fixed delivery fee (e.g., ৳60) automatically snapshots onto the order total.
  │ Enters recipient name, phone number, and street address.
  ▼
[4. Payment Method & Submission]
  │ Selects payment method: "bKash" (or Cash on Delivery / Card / Nagad).
  │ Screen displays Classio bKash number and simple instructions.
  │ Customer inputs bKash Transaction ID (`trxId`).
  │ Submits order.
  ▼
[5. Real-Time Tracking & Confirmation]
  │ Order confirmation displays secure non-sequential reference token (e.g., `#CLS-89214`).
  │ Order status displays "Verification Pending" → updates to "Confirmed" once Cashier verifies.
  │ Customer tracks preparation and delivery dispatch.
```

#### Friction Points & Mitigations:
- *Friction*: Forced sign-up causes 30%+ drop-off.  
  *Mitigation*: Streamlined 1-page Guest Checkout.
- *Friction*: Ambiguous delivery charges discovered at the door.  
  *Mitigation*: Transparent area dropdown with locked fee snapshot.
- *Friction*: Digital payment uncertainty.  
  *Mitigation*: Clear bKash send-money instructions with instant confirmation token.

---

### 1.2 Takeaway / Counter Pickup Customer Journey
```
[1. Order Placement]
  │ Customer selects "Takeaway / Self-Pickup".
  │ Delivery fee is locked at ৳0.
  │ Customer enters name and phone number.
  │ Chooses pickup payment (Pay at Counter in Cash / Pre-pay via bKash).
  ▼
[2. Preparation Notification]
  │ Order sent directly to Kitchen Queue upon confirmation.
  │ Tracking page shows "Preparing in Kitchen" → "Ready for Pickup".
  ▼
[3. Counter Fulfillment]
  │ Customer arrives at Classio counter, shows order reference `#CLS-89214`.
  │ Cashier scans/checks reference on POS screen.
  │ Cashier collects cash (if unpaid), hands over food package, marks "Fulfilled".
```

---

## 2. Staff & Operational Journeys

### 2.1 Cashier / POS Operator Journey

#### A. Order Creation & Rush-Hour Service:
```
[POS Active Screen]
  │ Cashier selects order type: "Dine-In" (Enters Table 4).
  │ Taps category "Fast Food" → taps "Burger", "Chicken Fry", "Frutika".
  │ Subtotal calculates instantly on screen.
  │ Customer requests bill round-off: Cashier applies ৳20 discount (within 5% limit).
  │ Customer pays ৳650 in Cash.
  │ Cashier taps "Cash" → Enters received ৳1000 → System shows change ৳350.
  │ Clicks "Confirm & Print":
  │   - Ticket sent to kitchen queue.
  │   - Ingredients deducted from FIFO stock.
  │   - Cash sales record logged to today's cashbook.
  │   - 80mm thermal receipt prints at counter.
```

#### B. Online Payment Verification:
```
[Incoming Verification Queue]
  │ Cashier sees delivery order `#CLS-89214` with method "bKash" and `trxId: 8A72B9X`.
  │ Checks restaurant bKash merchant phone/app.
  │ Verifies incoming ৳650 matches `trxId: 8A72B9X`.
  │ Clicks "Verify Payment":
  │   - PaymentStatus updates from "Verification Pending" to "Paid".
  │   - Audit log records cashier ID, timestamp, and verification channel.
  │   - Order transitions to "Confirmed", dispatching ticket to kitchen queue.
```

#### C. End-of-Day Cashier Daily Closing:
```
[Shift End - Daily Closing Screen]
  │ Cashier opens "Daily Closing" module.
  │ System displays auto-calculated parameters:
  │   - Opening Cash (Previous day cash carried forward): ৳5,000
  │   - Total Cash Sales today: ৳38,400
  │   - Other Cash Inflows: ৳0
  │   - Total Cash Expenses today: -৳4,200
  │   - Cash Supplier Bazar Payments: -৳12,000
  │   - Cash Refunds Disbursed: -৳200
  │   ─────────────────────────────────────────────
  │   - System Expected Closing Cash: ৳27,000
  │
  │ Cashier physically counts bills and coins in the drawer: Count = ৳26,950.
  │ Cashier enters "Counted Cash: ৳26,950".
  │ System calculates: Variance = -৳50 (Shortage).
  │ Cashier enters reason note: "Minor coin rounding difference during evening rush".
  │ Cashier clicks "Finalize Daily Closing":
  │   - Record is committed as IMMUTABLE.
  │   - Closing summary printed/stored for Owner review.
```

---

### 2.2 Kitchen Chef / Prep Cook Journey

```
[1. Kitchen Display Screen (KDS)]
  │ Screen mounted in cooking area shows confirmed orders ordered by age.
  │ Card displays: Table #4, 1x Burger (No mayo), 2x Chicken Fry.
  │ Order elapsed timer displays: "04:12" (Green badge).
  ▼
[2. Cooking Execution]
  │ Chef starts cooking.
  │ Chef taps card: Status advances to "In Preparation" (Blue badge).
  │ Timer continues tracking.
  ▼
[3. Ready for Service]
  │ Cooking completes.
  │ Chef taps card: Status advances to "Ready" (Green checkmark).
  │ Front-of-house waiter/cashier receives prompt to serve Table #4.
  ▼
[4. Shift End - Kitchen Output & Leftovers Entry]
  │ Chef opens "Daily Output & Leftovers" tab on KDS tablet.
  │ Selects prepared items (Thai Soup, Chicken Fry, Tehari).
  │ Enters remaining unsold portions in refrigeration.
  │ Tags high-velocity items into "Matha Nosto" and slow-movers into "Ghumonto".
  │ Submits output log.
```

---

### 2.3 Bazar Purchaser & Supplier Accounting Journey

```
[1. Morning Market Purchasing]
  │ Manager / Purchaser buys supplies from Mirpur Market, Chicken vendor, Coca-Cola distributor.
  │ Receives physical market bills / memos.
  ▼
[2. Bazar Record Entry]
  │ User opens "Bazar / Purchasing" module in Classio Admin.
  │ Selects Vendor: "Mirpur Market".
  │ Enters items: Chicken (20 kg @ ৳220/kg = ৳4,400), Bread Buns (50 pcs @ ৳15 = ৳750).
  │ System loads: "Previous Due: ৳3,200".
  │ Today's Bill: ৳5,150. Total Outstanding: ৳8,350.
  │ Purchaser pays vendor ৳5,000 in Cash from drawer:
  │   - "Paid: ৳5,000" logged.
  │   - Remaining Due: ৳3,350 updated on vendor ledger.
  ▼
[3. Automatic FIFO Stock & Cashbook Integration]
  │ System automatically:
  │   1. Creates new FIFO batches for Chicken (20kg @ ৳220) and Buns (50pcs @ ৳15).
  │   2. Records Cashbook outflow of ৳5,000 under "Supplier Payment - Mirpur Market".
  │   3. Leaves ৳3,350 in Accounts Payable (Supplier Ledger).
```

---

### 2.4 Restaurant Owner / Admin Journey

```
[1. Configuration & Oversight]
  │ Owner logs in via secure Admin portal.
  │ Configures Delivery Areas and fixed fees (e.g., Sector 1 = ৳50, Sector 2 = ৳80).
  │ Sets Cashier Discount Limit (e.g., 5% max).
  ▼
[2. Financial & Discrepancy Review]
  │ Reviews yesterday's finalized Cash Closing:
  │   - Sees -৳50 variance with cashier's note.
  │   - If a missing ৳50 expense memo is found later, Owner creates a linked "Closing Adjustment"
  │     without altering the original closing record.
  ▼
[3. Managerial Reporting]
  │ Opens "Reports & Analytics":
  │   - Reviews Net Sales, Cashbook Balance, and true FIFO Gross Profit.
  │   - Identifies "Matha Nosto" profitable dishes vs. high-wastage dishes.
  │   - Checks supplier balances to schedule upcoming supplier payments.
```
