# Classio Restaurant — Admin & Owner Guide (অ্যাডমিন ও মালিক গাইড)

**Target Screens**: `/admin`, `/admin/reports`  
**Roles**: `Owner`, `Cashier` (Restricted)  

---

## 1. Online Order Verification Queue (`/admin`)

When a customer places a delivery or takeaway order on the website:
1. The order enters the dashboard with status **Verification Pending** (হলুদ স্ট্যাটাস).
2. The card displays:
   - Order Reference (e.g. `#CLS-82914`)
   - Customer Name, Phone, and Delivery Address
   - Payment Method (`bKash`, `Nagad`, `Bank`) and customer-submitted **TrxID**
   - Item breakdown and total payable amount
3. **Verification Actions**:
   - **Verify Payment (ভেরিফাই করুন)**: Click to confirm that the money was received in the restaurant's merchant wallet. The order moves to `Confirmed`, stock is deducted, and the ticket enters the Kitchen Queue.
   - **Reject Payment (বাতিল করুন)**: If the TrxID is invalid, fake, or unpaid, enter a rejection reason. The order moves to `Cancelled`, and the customer's tracking page informs them of the rejection.

---

## 2. Order Status Lifecycle

```
[Customer Placed] ──(Online Payment Pending)──> [Verification Pending]
                                                       │
                                   ┌───────────────────┴───────────────────┐
                                   ▼                                       ▼
                             [Confirmed]                              [Cancelled]
                                   │
                                   ▼
                              [Preparing]  (Kitchen Cooking)
                                   │
                                   ▼
                                [Ready]    (Plated & Packed)
                                   │
                                   ▼
                              [Delivered]  (Fulfillment Complete)
```

---

## 3. Executive Reporting & Profit/Loss (`/admin/reports`)

### Sales & Channels Tab
- **Period Filter**: Daily (আজকের), Monthly (চলতি মাস), Yearly (বার্ষিক).
- **Executive KPIs**: Net Sales Revenue, Gross Sales, Total Orders, Average Order Value (AOV), Discounts, Cancellation Rate.
- **Fulfillment Channels**: Revenue split across Dine-in, Takeaway, and Delivery.
- **Top 10 Menu Items**: Ranking by units sold and revenue generated.

### Profit & Loss (P&L) Tab (Owner Only)
- Waterfall Statement:
  - **Net Sales Revenue**: Collected customer revenue.
  - **(-) Cost of Goods Sold (COGS)**: Sum of all FIFO purchase batch ingredient costs depleted at order fulfillment.
  - **(=) Gross Profit & Gross Margin %**.
  - **(-) Operating Expenses (OPEX)**: Sum of petty cash vouchers.
  - **(=) Operating Net Profit & Net Margin %**.

### Export & Printing
- **Export CSV**: Universal spreadsheet export for sales metrics, expense vouchers, and P&L statements.
- **Print View**: Formatted printable layout for managerial meetings.
