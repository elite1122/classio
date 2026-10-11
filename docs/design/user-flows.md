# Classio Restaurant Management System — User Flows & State Logic

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Interactive Decision Trees, Branching Logic, and Error Handling

---

## 1. Flow 1: Customer Online Ordering & Express Checkout

```mermaid
graph TD
    A[Start: Customer on Menu] --> B{Choose Fulfillment}
    B -->|Takeaway / Pickup| C[Set Delivery Fee = ৳0]
    B -->|Home Delivery| D[Select Delivery Area]
    D --> E[Snapshot Fixed Area Delivery Fee]
    
    C --> F[Add Items & Notes to Cart]
    E --> F
    
    F --> G[Click Proceed to Checkout]
    G --> H{Customer Authenticated?}
    H -->|Yes| I[Pre-fill Customer Profile]
    H -->|No / Guest| J[Guest Mode: Enter Name, Phone, Address]
    
    I --> K[Select Payment Method]
    J --> K
    
    K -->|Cash / COD| L[Create Order with PaymentStatus: Unpaid]
    K -->|bKash / Nagad / Bank| M[Display Account # & Prompt for TrxID]
    M --> N[Customer Submits TrxID]
    N --> O[Create Order with PaymentStatus: Verification Pending]
    
    L --> P[Redirect to /order/:token]
    O --> P
    
    P --> Q[Poll Order Status & Display Real-Time Updates]
```

### Edge Cases & Error Loops:
- **Delivery Area Not Selected**: Form highlights area selector with amber border; submit button disabled until valid zone picked.
- **Item Becomes Sold-Out While in Cart**: Server validation rejects submission; displays warning `"Thai Soup is currently sold out"`, updates cart quantity to 0, and prompts user to adjust cart.
- **Duplicate Submit Protection**: Submit button disabled and shows loading spinner on first click (`isSubmitting = true`); backend checks idempotency token.

---

## 2. Flow 2: POS Cashier Billing & Discount Enforcement

```mermaid
graph TD
    A[Cashier on POS Grid] --> B[Select Order Type: Dine-in / Takeaway / Delivery]
    B --> C[Tap Categories & Add Dishes]
    C --> D[Review Order Sidebar Subtotal]
    
    D --> E{Customer Requests Discount?}
    E -->|No| F[Select Payment Channel]
    E -->|Yes| G[Enter Discount Amount / %]
    
    G --> H{Discount <= Cashier Limit?}
    H -->|Yes (e.g. <= 5%)| I[Apply Discount to Subtotal]
    H -->|No (> 5%)| J[Prompt for Owner PIN / Elevation]
    J -->|PIN Approved| I
    J -->|Cancelled| D
    
    I --> F
    F -->|Cash| K[Enter Cash Received -> Calculate Change]
    F -->|bKash / Card / Nagad| L[Input TrxID / Slip Number]
    
    K --> M[Click Confirm & Place Order]
    L --> M
    
    M --> N{Sufficient Ingredient Stock?}
    N -->|Yes| O[Confirm Order -> Deduct FIFO Stock -> Send to Kitchen]
    N -->|Low / Depleted Stock| P[Display Insufficient Stock Warning Modal]
    
    P -->|Authorized Staff Override| Q[Log AUDIT_STOCK_OVERRIDE with Actor & Reason]
    Q --> O
    P -->|Cancel| D
    
    O --> R[Print 80mm Receipt Ticket & Reset POS Screen]
```

---

## 3. Flow 3: Kitchen Display (KDS) Order Progression

```mermaid
graph TD
    A[Order Confirmed by Cashier / System] --> B[Ticket Pops on Kitchen Queue with Chime]
    B --> C[Card Shows: Order #, Age Timer, Table/Type, Items & Notes]
    
    C --> D[Timer Counts Up: Green < 10m, Yellow 10-18m, Red > 18m]
    
    C --> E[Chef Taps Card Header]
    E --> F[Status Advances to: In Preparation (Blue)]
    
    F --> G[Chef Finishes Cooking Dishes]
    G --> H[Chef Taps 'Complete' Button]
    H --> I[Status Advances to: Ready (Green)]
    
    I --> J[Order moves to Expeditor / Fulfill counter]
    J --> K[Cashier marks Fulfilled when picked up or dispatched]
```

---

## 4. Flow 4: Daily Bazar & Supplier Bill Accounting

```mermaid
graph TD
    A[Start: Morning Bazar Invoices] --> B[Admin opens /admin/purchases]
    B --> C[Select Vendor / Market e.g. Mirpur Market]
    C --> D[System Displays Current Due Balance]
    
    D --> E[Add Purchased Line Items: Name, Qty, Unit, Price]
    E --> F[System Calculates Today's Bill Total]
    
    F --> G[Enter Immediate Cash Paid from Drawer]
    G --> H[System Calculates Remaining Due = Total - Paid]
    
    H --> I[Submit Purchase Record]
    I --> J[Backend Transaction:]
    J --> K[1. Create FIFO Inventory Batches with Unit Costs]
    J --> L[2. Update Supplier Ledger with Bill & Remaining Due]
    J --> M[3. If Paid > 0: Record Cash Outflow in Cashbook]
```

---

## 5. Flow 5: Cashier End-of-Day Closing & Adjustment

```mermaid
graph TD
    A[Shift End: Cashier Opens Daily Closing] --> B[System Computes Expected Cash]
    B --> C[Expected = Open + CashSales + Receipts - CashExp - SupplierPaid - Refunds]
    
    C --> D[Cashier Physically Counts Drawer Bills & Coins]
    D --> E[Cashier Enters Actual Counted Cash]
    
    E --> F[System Computes Variance = Counted - Expected]
    F --> G{Variance != 0?}
    G -->|Yes: Shortage / Surplus| H[Mandatory Explanation Field Enabled]
    G -->|No: Exact Match| I[Notes Optional]
    
    H --> J[Cashier Submits Closing]
    I --> J
    
    J --> K[Record Committed as IMMUTABLE]
    K --> L[Shift Locked]
    
    L --> M{Discrepancy Discovered Next Day?}
    M -->|No| N[End of Process]
    M -->|Yes| O[Owner Reviews Discrepancy]
    O --> P[Owner Creates Linked Closing Adjustment Record]
    P --> Q[Original Closing Unchanged; Net Variance Updated in Ledger]
```
