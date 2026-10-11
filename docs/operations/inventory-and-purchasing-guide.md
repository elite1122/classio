# Classio Restaurant — Inventory & Purchasing Guide (বাজার ও ইনভেন্টরি গাইড)

**Target Screens**: `/admin/bazar`, `/admin/suppliers`, `/admin/inventory`  
**Roles**: `Owner`, `Cashier`  

---

## 1. The Two-Event Principle

To ensure financial and inventory integrity, purchasing follows two distinct events:

1. **Event 1: Inward Purchase Bill**:
   - Recording a Bazar bill increments stock quantities in the warehouse and creates FIFO purchase batches.
   - Recording a bill **does NOT** automatically count as cash paid. It creates a liability in the Supplier's Ledger.
2. **Event 2: Payment Disbursement**:
   - Paying a supplier (full or partial) decreases the outstanding due balance.
   - Only payments marked with method `Cash` deduct from the cashier's daily cash drawer closing. Payments made via bank wire or bKash do not affect the physical drawer.

---

## 2. Inwarding Bazar Supplies (`/admin/bazar`)

1. Open `/admin/bazar` and click **+ New Purchase Bill (+ নতুন বাজার এন্ট্রি)**.
2. **Supplier**: Select from the dropdown (e.g., Mirpur Poultry, Al-Madina Bakery) or leave as "Direct Bazar / Cash Vendor" for open-market purchases.
3. **Category**: Select the procurement category (Meat & Poultry, Dairy & Bakery, Groceries, Packaging, Spices).
4. **Line Items**:
   - Link each line to a catalog ingredient (e.g., `Chicken Meat`, `Burger Bun`, `Cheese Slice`).
   - Enter Quantity (e.g. `20 kg`), Unit, and Purchase Rate (e.g. `৳ 210/kg`).
   - Line totals are computed automatically.
5. **Immediate Cash Settlement**:
   - If cash was paid immediately from the drawer to the delivery driver/vendor, enter the amount in **Paid Amount (৳)** with method **Cash**.
   - If purchased on credit, leave Paid Amount as `0`.
6. Click **Confirm Bazar Bill & Inward Stock**.
7. **System Automation**:
   - Generates an active batch in `inventory_batches` with batch number and unit purchase cost.
   - Increments ingredient stock on hand.
   - Updates supplier running due balance.

---

## 3. Disbursing Supplier Payments (`/admin/suppliers`)

1. Open `/admin/suppliers` to view active suppliers and their current outstanding balances.
2. Click **View Ledger (লেজার দেখুন)** on the supplier card.
3. Review chronological transaction ledger (Bills vs Payments).
4. Click **+ Disburse Payment (+ দেনা পরিশোধ করুন)**:
   - Enter Amount (৳).
   - Select Payment Method: `Cash` (deducts from drawer) or `Bank` / `bKash`.
   - Enter memo/receipt number and notes.
5. Click **Confirm Payout**.
6. Supplier outstanding due is immediately updated, and the transaction is recorded in the permanent audit ledger.

---

## 4. Recipe-Based Stock Deductions (`/admin/inventory`)

- Ingredients are linked to menu items via recipe **Bills of Materials (BOM)**:
  - *Example*: 1 Classio Burger requires 1 Bun, 120g Chicken Meat, 1 Cheese Slice, and 20g Mayo/Sauce.
- When an order is confirmed (either via POS or online payment verification), the stock engine automatically:
  1. Finds the earliest active purchase batch with remaining stock (FIFO).
  2. Deducts the exact ingredient quantity required.
  3. Records the movement in `stock_movements` with batch unit cost and Cost of Goods Sold (COGS).
  4. Marks batches as `EXHAUSTED` when remaining quantity reaches 0.
