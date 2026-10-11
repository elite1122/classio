# Classio Restaurant — Cashier Shift Closing Guide (ক্যাশিয়ার সমাপনী নির্দেশিকা)

**Target Screen**: `/pos/closing`  
**Role Required**: `Cashier` or `Owner`  
**Timing**: End of each operating shift (Daily @ ~11:00 PM)  

---

## 1. Physical Cash Isolation Rule

The cash drawer balance monitors **physical paper banknotes and coins only**:
$$\text{Expected Cash} = \text{Opening Float} + \text{Cash Sales} - \text{Cash Expenses} - \text{Supplier Cash Paid} - \text{Cash Refunds}$$

> [!IMPORTANT]
> **Digital Sales (bKash, Nagad, Card, Bank)** are received directly into restaurant merchant accounts. They do not exist as paper money in the drawer and are **excluded** from drawer expected cash.

---

## 2. Step-by-Step Closing Procedure

### Step 1: Open Daily Closing Screen
1. Click the **Daily Closing (সমাপনী)** button in the top right corner of the POS screen or navigate to `/pos/closing`.
2. Inspect the real-time breakdown cards:
   - **Opening Cash Float**: Default ৳2,000 (adjust if actual morning float differed).
   - **(+) Cash Sales**: Automated sum of all cash-paid tickets.
   - **(-) Petty Cash Expenses**: Automated sum of operational expense vouchers.
   - **(-) Supplier Cash Payouts**: Automated sum of supplier payments disbursed in cash.
   - **(=) Expected in Drawer (৳)**: Calculated target amount that should be inside the physical cash box.

### Step 2: Physical Cash Counting
1. Take out all paper notes and coins from the drawer.
2. Group and count by denomination:
   - ৳1000 notes × count
   - ৳500 notes × count
   - ৳100, ৳50, ৳20, ৳10 notes
   - Coins (৳5, ৳2, ৳1)
3. Enter the total calculated figure into the **Physically Counted Cash in Drawer (৳)** field.

### Step 3: Review Variance
The system immediately computes the difference between Counted Cash and Expected Cash:
- **Balanced (৳ 0)**: Green badge. Physical cash matches the system exactly.
- **Shortage (- ৳ X)**: Red badge. Drawer has less cash than expected.
- **Surplus (+ ৳ X)**: Blue badge. Drawer has more cash than expected.

### Step 4: Mandatory Closing Reason
- If any shortage or surplus exists, enter a concise explanation in the **Closing Notes** field (e.g., `৳20 shortage due to coin rounding during peak dinner rush`).

### Step 5: Finalize and Seal Shift
1. Click **Finalize & Lock Daily Closing**.
2. Confirm the browser prompt.
3. The closing record is stamped with `isImmutable: true` and archived with an immutable reference code (`CLS-CLOSE-YYYYMMDD`).

---

## 3. Immutability & Correction Policy
- A finalized closing **cannot be edited or deleted**.
- If a calculation error is discovered later, authorized staff must record a **Correction Adjustment Voucher** referencing the closing reference code. The original closing remains unchanged in the historical archive.
