# Classio Restaurant Management System — Business Rules Specification

**Status:** Phase 0 Deliverable  
**Date:** October 2026  
**Version:** 1.0  
**Scope:** Core Operational, Inventory, Accounting, and Financial Rules

---

## 1. Ordering and Sales Rules

### 1.1 Channels & Types
1. **Dine-In**:
   - Requires a valid Table Number or identifier.
   - Delivery fee is strictly 0.
   - May be created as unpaid or paid upfront depending on operational flow.
2. **Takeaway / Pickup**:
   - Customer picks up order at the counter.
   - Delivery fee is strictly 0.
   - Requires customer name and contact phone number.
3. **Delivery (Online Website & POS Direct)**:
   - Requires delivery address and phone number.
   - Requires selection of a defined Delivery Area.
   - Delivery fee snapshot is taken from the admin-configured fee table at order creation time. Subsequent updates to delivery area fees will not alter existing orders.

### 1.2 Price and Fee Snapshots (Historical Integrity)
- Every line item on an order must store an immutable snapshot of:
  - `itemId`: Reference to the catalog menu item.
  - `name`: Name at the time of order (English and Bengali).
  - `unitPrice`: Base price at the time of order.
  - `quantity`: Ordered quantity.
  - `subtotal`: `unitPrice * quantity`.
  - `selectedModifiers` / `itemNotes`: Specific modifications chosen.
- The order must record:
  - `subtotal`: Sum of all line item subtotals.
  - `deliveryFeeSnapshot`: Delivery fee calculated at checkout.
  - `discountAmount`: Total discount applied.
  - `totalAmount`: `subtotal + deliveryFeeSnapshot - discountAmount`.
- **Integrity Rule**: If menu item prices or delivery fees change in the database tomorrow, historical orders must reflect the exact prices and totals agreed upon at the time of purchase.

### 1.3 Discount Policy
- Discounts may be applied at POS or checkout (if a coupon/promotion is configured).
- **Cashier Limit**: Cashiers may apply a discount up to a maximum threshold configured by Admin (e.g., up to X% or maximum Y BDT).
- Any discount exceeding the cashier threshold requires Owner/Admin authorization.
- Every applied discount must capture: `discountAmount`, `discountReason`, `authorizedBy`, and `timestamp`.

### 1.4 Cancellation & Refund Policy
- **Order Cancellation**:
  - Only allowed in pre-fulfillment states (e.g., Pending, Confirmed, Preparing).
  - An order cancellation **never automatically restores ingredients** to inventory. Ingredients may have already been chopped, cooked, or discarded.
  - A cancellation triggers an operational alert prompting staff to record a manual stock adjustment for any ingredients that were legitimately recovered and returned to storage.
- **Refunds**:
  - Refunds are permitted within a configurable limit by Cashiers.
  - Refunds exceeding the cashier limit require Owner approval.
  - Refunds must record: `refundAmount`, `refundMethod` (Cash, bKash, etc.), `originalPaymentReference`, `reason`, `authorizedBy`, and `timestamp`.
  - Refunds must be accounted for as cash outflows if disbursed in cash, reducing expected cash for the day.

---

## 2. Order & Payment State Machines

To ensure data integrity, `OrderStatus` and `PaymentStatus` are modeled as completely separate state machines.

```
Order State Machine:
[Placed / Pending Confirmation]
          │
          ▼ (Order Confirmed: triggers FIFO recipe deduction)
     [Confirmed]
          │
          ▼ (Kitchen picks up)
    [In Preparation]
          │
          ▼ (Cooking complete)
       [Ready]
          │
          ▼ (Handed to customer / Delivered)
     [Fulfilled]

Alternate Branch:
[Placed] / [Confirmed] / [In Preparation] ──► [Cancelled] (Requires staff stock review)
```

```
Payment State Machine:
       [Unpaid]
          │
          ├───────────────────────────────┐
          │ (Cash on delivery / Dine-in)  │ (bKash / Nagad / Bank / Card submitted)
          ▼                               ▼
        [Paid]                   [Verification Pending]
          │                               │
          │                               ▼ (Verified by Cashier / Admin)
          │                             [Paid]
          │                               │
          └───────────────┬───────────────┘
                          │
                          ▼ (Refund issued)
                      [Refunded]
              (or [Partially Refunded] if approved)
```

### 2.1 State Transition Rules
- Kitchen display displays orders only once they enter `Confirmed` (or `In Preparation`).
- An order can only transition to `Fulfilled` if payment status is `Paid` (or approved pay-later credit by Owner).
- Manual payment verification requires the verifying user (`verifiedBy`), payment transaction ID (`trxId`), method, and timestamp to be recorded in the payment record and audit log.

---

## 3. Recipe Inventory & FIFO Costing Rules

### 3.1 Deduction Trigger & Atomicity
- **Exact Deduction Point**: Stock deduction occurs at **Order Confirmation**.
- **Atomicity**: The deduction of all recipe ingredients for all items in an order must be executed transactionally (via MongoDB multi-document transactions) or with strict idempotency keys.
- **Duplicate Prevention**: Every stock deduction transaction is keyed to the `orderId` and a state lock. Retrying order confirmation cannot result in duplicate inventory deductions.

### 3.2 FIFO (First-In, First-Out) Consumption
- Inventory is tracked in **Purchase Batches** created during purchasing/Bazar receipt.
- Each batch stores: `batchId`, `ingredientId`, `receivedDate`, `initialQuantity`, `remainingQuantity`, `unitCost`, and `supplierId`.
- When an order consumes an ingredient:
  1. The system queries active batches for `ingredientId` where `remainingQuantity > 0`, ordered by `receivedDate ASC`.
  2. The required quantity is depleted from the oldest batch first.
  3. If the oldest batch has insufficient quantity, it is depleted to 0, and the remaining requirement is drawn from the next oldest batch.
  4. The cost of goods sold (COGS) for each portion is calculated as the sum of `consumedQuantity * batchUnitCost`.

### 3.3 Insufficient Stock & Override Policy
- If `currentStock < requiredQuantity` when confirming an order:
  - System displays an **Insufficient Stock Warning**.
  - **Override**: An authorized staff member (Cashier with permission or Admin) may choose to override the warning to prevent turning away a customer.
  - Every override must record: `authorizedBy`, `shortfallQuantity`, `reason`, and `timestamp` in the audit log.
  - *Open Policy Decision*: Whether stock numbers reflect negative balances (e.g., -2.5 kg) to represent unrecorded incoming stock, or remain at 0 with a logged deficit variance.

### 3.4 Spoilage, Waste, and Kitchen Leftovers
- Uncooked ingredient spoilage/waste is recorded via an immutable **Stock Wastage Entry** specifying: `ingredientId`, `quantity`, `unit`, `reason` (spoilage, damage, expiration), `reportedBy`, and `timestamp`.
- Kitchen output and daily leftovers (based on kitchen operations) are logged at shift end to reconcile prepared vs. sold food.
- Waste entries deduct inventory batches using FIFO and are accounted for in inventory loss / write-off reports.

---

## 4. Purchasing (Bazar) and Supplier Ledger Rules

### 4.1 Separation of Bill vs. Payment
- **Recording a Purchase Bill**:
  - Represents the acquisition of goods from a vendor/market (Bazar).
  - Increases the restaurant's accounts payable / supplier due balance.
  - Increases ingredient inventory by creating new FIFO purchase batches.
  - **Does NOT affect the Cashbook or Cash Closing** unless an immediate cash disbursement is recorded in conjunction.
- **Recording a Supplier Payment**:
  - Represents the disbursement of funds to settle an outstanding balance.
  - Decreases the restaurant's payable balance to that supplier.
  - Decreases the Cashbook balance (if paid in Cash) or bank/mobile wallet balance.
  - Captures: `supplierId`, `amount`, `paymentMethod` (Cash, bKash, Bank), `disbursedBy`, `voucherReference`, and `timestamp`.

### 4.2 Supplier Ledger Formula
For each supplier, the ledger maintains an immutable history of bills and payments:
$$\text{Current Due Balance} = \text{Opening Balance} + \sum \text{Purchase Bills} - \sum \text{Supplier Payments}$$

---

## 5. Expenses and Daily Cashbook Rules

### 5.1 Cashbook Movement
The Cashbook monitors physical cash on premises. Every cash transaction creates an immutable cash ledger entry:
- **Cash Inflows (+)**:
  - Cash sales receipts from POS (dine-in, takeaway, delivery).
  - Owner capital contributions / cash receipts (non-sales).
- **Cash Outflows (-)**:
  - Cash paid for direct operational expenses (e.g., petty cash, utilities, tea/coffee).
  - Cash disbursed to suppliers for Bazar bills.
  - Cash refunds paid out to customers.

### 5.2 Daily Cashier Closing Formula
At the end of each shift/day, the cashier performs a physical cash count. The system calculates the expected closing cash:
$$\text{Expected Cash} = \text{Opening Cash} + \text{Cash Sales} + \text{Other Cash Inflows} - \text{Cash Expenses} - \text{Cash Supplier Payments} - \text{Cash Refunds}$$

$$\text{Variance (Shortage / Surplus)} = \text{Actual Counted Cash} - \text{Expected Cash}$$

### 5.3 Immutability of Finalized Closings
- Once the Cashier submits the daily closing, the record is **locked and immutable**.
- If a mistake is discovered later (e.g., an unrecorded cash receipt or expense ticket found the next morning):
  - The finalized closing record is **NEVER directly edited**.
  - A linked **Adjustment Entry** must be created with: `closingId`, `adjustmentAmount`, `reason`, `authorizedBy`, and `timestamp`.
  - The audit log retains both the original closing figures and the post-closing adjustments.

---

## 6. Financial Reporting Definitions

To guarantee reporting integrity, the system strictly separates distinct accounting metrics:

1. **Gross Sales**:
   $$\text{Gross Sales} = \sum (\text{Line Item Subtotals}) + \sum (\text{Delivery Fees})$$
2. **Net Sales**:
   $$\text{Net Sales} = \text{Gross Sales} - \text{Discounts} - \text{Approved Refunds}$$
3. **Cash Balance (Physical Cash)**:
   $$\text{Cash Balance} = \text{Net Cash Inflow for the Period}$$
   *(Never conflated with Net Sales, as sales may have occurred via Card, bKash, or remain unpaid).*
4. **Cost of Goods Sold (COGS)**:
   $$\text{COGS} = \sum (\text{FIFO Batch Unit Cost} \times \text{Ingredient Quantity Consumed in Fulfilled Orders})$$
5. **Gross Profit**:
   $$\text{Gross Profit} = \text{Net Sales} - \text{COGS}$$
6. **Operating Expenses (OPEX)**:
   $$\text{OPEX} = \sum \text{Operating Expenses Recorded for the Period (Rent, Utilities, Supplies, etc.)}$$
7. **Net Profit**:
   $$\text{Net Profit} = \text{Gross Profit} - \text{OPEX} - \text{Inventory Wastage Losses}$$

---

## 7. Security and Audit Logging Rules

- **Zero Silent Mutations**: Every financial record (order price, discount, payment verification, refund, supplier payment, closing adjustment) and stock record must have a permanent audit trail.
- **Audit Record Schema**:
  - `actorId`: User ID or system service identifier.
  - `role`: Role of actor at execution time.
  - `action`: Specific action code (e.g., `DISCOUNT_OVERRIDE`, `MANUAL_PAYMENT_VERIFIED`, `INVENTORY_OVERRIDE`, `CLOSING_ADJUSTMENT`).
  - `entityId`: Target document ID.
  - `beforeState`: Key properties before mutation.
  - `afterState`: Key properties after mutation.
  - `reason`: Required textual justification.
  - `ipAddress` & `userAgent`: Client network signature.
  - `timestamp`: UTC ISO timestamp.
- **Server Enforcement**: All validation, totals recalculation, role permissions, and idempotency checks must execute on the Express server. The frontend client is treated as an untrusted presentation layer.
