# Classio Restaurant Management System — Financial & Inventory Engine Model

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Mathematical Formulations, FIFO Depletion Algorithms, Cashbook Rules, and Accrual P&L Logic

---

## 1. FIFO Inventory Engine & Costing Model

### 1.1 The Batch Depletion Algorithm
Inventory is tracked in immutable **Purchase Batches** created upon Bazar entry. When an order transitions to `Confirmed`, the recipe ingredients are depleted sequentially:

```mermaid
graph TD
    A[Order Confirmed: Item Requires 0.500 kg Chicken] --> B[Query active batches for Chicken WHERE remainingQty > 0 ORDER BY receivedDate ASC]
    B --> C[Batch 1: Received 09/10, remainingQty: 0.300 kg @ ৳210/kg]
    C --> D[Deplete Batch 1 remainingQty to 0.000 kg]
    D --> E[Batch 1 Status = DEPLETED; COGS += 0.300 * 210 = ৳63.00]
    E --> F[Remaining Requirement: 0.200 kg]
    F --> G[Batch 2: Received 11/10, remainingQty: 10.000 kg @ ৳220/kg]
    G --> H[Deduct 0.200 kg from Batch 2 -> new remainingQty: 9.800 kg]
    H --> I[COGS += 0.200 * 220 = ৳44.00]
    I --> J[Total Item Ingredient COGS = ৳63 + ৳44 = ৳107.00]
    J --> K[Insert Immutable Stock Movement Records]
```

### 1.2 Mathematical Formulation of COGS
For any fulfilled order $O$, the Cost of Goods Sold is the exact sum of all depleted batch slices:
$$\text{COGS}_O = \sum_{i \in \text{Ingredients}} \sum_{b \in \text{Batches}_{i}} \left( q_{i,b} \times u_b \right)$$
Where:
- $q_{i,b}$: Quantity of ingredient $i$ depleted from batch $b$.
- $u_b$: Unit cost of batch $b$ at the time of purchase.

### 1.3 Recipe Base Unit Conversions
To prevent rounding errors and unit mismatches, ingredients are normalized into standard base units:
- **Mass / Weight**: Base unit is **Kilogram (kg)**. Milligrams and grams convert via: $1\text{ g} = 0.001\text{ kg}$.
- **Volume / Liquid**: Base unit is **Liter (L)**. Milliliters convert via: $1\text{ ml} = 0.001\text{ L}$.
- **Discrete Items**: Base unit is **Piece (pcs)** (e.g., Bread Buns, Coca-Cola bottles).

### 1.4 Insufficient-Stock Override & Negative Stock Policy
When an authorized staff member overrides an insufficient-stock alert:
1. Active batches are depleted to zero.
2. The remaining shortfall quantity is logged into a dedicated **Unmatched Deficit Ledger** (e.g., $-1.5\text{ kg}$ Chicken).
3. The system flags an alert banner in Admin: `"Pending Bazar Bills Required to Reconcile Deficit"`.
4. When the morning Bazar bill is entered later that day, the new incoming purchase batch automatically absorbs the negative deficit first at the new batch's unit cost, reconciling current stock back to positive balance.

---

## 2. Supplier Purchasing Ledger Model

### 2.1 The Two-Event Principle
A fundamental financial rule of Classio is the strict separation of **Liability Incurrence** from **Cash Disbursement**:

1. **Event 1: Recording a Bazar Bill**:
   - Increases Inventory asset value.
   - Increases Supplier Accounts Payable liability.
   - **Does NOT affect drawer cash**.
2. **Event 2: Disbursing a Supplier Payment**:
   - Decreases Supplier Accounts Payable liability.
   - Decreases Drawer Cash (if paid in cash) or bank account.

### 2.2 Supplier Running Due Balance Formula
For any supplier $S$ at any given point in time $t$:
$$\text{Outstanding Due}_S = \text{Opening Balance}_S + \sum_{k=1}^{n} \text{Bill Total}_{S,k} - \sum_{j=1}^{m} \text{Payment Amount}_{S,j}$$

---

## 3. Physical Cashbook & Daily Closing Formula

### 3.1 Cash Isolation Rule
The Cashbook and Daily Closing monitor **physical paper cash and coins** present in the cashier's drawer.
- Card transactions, bKash transfers, and bank deposits are tracked in separate digital clearing accounts and **NEVER** entered into the cash drawer count.

### 3.2 Expected Closing Cash Formula
At shift end, the system automatically evaluates expected cash:
$$\text{Expected Cash} = C_{\text{open}} + C_{\text{sales}} + C_{\text{receipts}} - C_{\text{expenses}} - C_{\text{supplier}} - C_{\text{refunds}}$$
Where:
- $C_{\text{open}}$: Opening cash drawer float carried from previous shift.
- $C_{\text{sales}}$: Sum of all POS orders paid in physical cash during shift.
- $C_{\text{receipts}}$: Non-sales cash injections (owner capital, petty cash top-ups).
- $C_{\text{expenses}}$: Cash paid for operational vouchers (Staff meals / Launch, supplies).
- $C_{\text{supplier}}$: Cash paid out to suppliers from the drawer for bazar bills.
- $C_{\text{refunds}}$: Customer refunds paid out in physical cash.

### 3.3 Cash Drawer Variance
$$\text{Variance} = C_{\text{counted}} - C_{\text{expected}}$$
- $\text{Variance} = 0$: Perfect reconciliation.
- $\text{Variance} < 0$: Cash **Shortage** (ঘাটতি).
- $\text{Variance} > 0$: Cash **Surplus** (উদ্বৃত্ত).

### 3.4 Post-Closing Immutability & Adjustments
Once submitted by the cashier, the closing record is **locked and immutable**. If a discrepancy or missing expense ticket is discovered later:
$$\text{Adjusted Closing Cash} = C_{\text{original\_expected}} + \sum \Delta_{\text{adjustments}}$$
The original document remains unaltered; adjustment records reference the target closing ID with actor and justification.

---

## 4. True Managerial Profit & Loss (P&L) Framework

To guarantee reporting truthfulness, Classio computes profitability using standard accrual accounting:

### 4.1 Revenue Hierarchy
1. **Gross Sales**:
   $$\text{Gross Sales} = \sum \text{Line Item Subtotals} + \sum \text{Delivery Fees}$$
2. **Net Sales**:
   $$\text{Net Sales} = \text{Gross Sales} - \text{Discounts Applied} - \text{Approved Refunds}$$

### 4.2 Gross Profit
$$\text{Gross Profit} = \text{Net Sales} - \text{COGS}_{\text{FIFO}}$$
$$\text{Gross Margin \%} = \left( \frac{\text{Gross Profit}}{\text{Net Sales}} \right) \times 100$$

### 4.3 Operating Expenses (OPEX)
Derived directly from verified Classio expense categories:
$$\text{Total OPEX} = \text{Staff Meals (Launch)} + \text{Premise Rent} + \text{Utilities (Gas/Electric)} + \text{Consumables (Tissue/Supplies)} + \text{Miscellaneous}$$

### 4.4 Net Operating Profit
$$\text{Net Profit} = \text{Gross Profit} - \text{Total OPEX} - \text{Inventory Wastage / Spoilage Losses}$$
*(Note: Tax/VAT is excluded from Release 1.0 as approved).*
