# Classio Restaurant Management System — Product Strategy & Vision

**Status:** Phase 1 Deliverable  
**Date:** October 2026  
**Scope:** Core Value Proposition, Operational Differentiation, Target Segments, and Success Metrics

---

## 1. Product Vision & Value Proposition

### 1.1 The Core Problem
Most single-branch restaurants in Bangladesh operate with fragmented, disconnected tools:
- Online orders arrive via third-party delivery apps charging 20–30% commissions or via unstructured phone/WhatsApp messages.
- Dine-in and takeaway orders are scribbled on paper or keyed into standalone billing software that doesn't talk to the kitchen.
- Kitchen cooks independently of stock counts, causing sudden mid-rush stock-outs.
- Daily market purchasing (Bazar from Mirpur Market, local butchers, beverage suppliers) is maintained in handwritten notebooks.
- Cashier end-of-day closing is prone to discrepancies, unrecorded petty cash slips, and conflation of sales revenue with cash in the drawer.

### 1.2 The Classio Solution
Classio provides an **all-in-one, closed-loop restaurant operating system** built specifically for a modern single physical restaurant branch in Bangladesh. It connects:
$$\text{Customer Web / POS} \longrightarrow \text{Kitchen Queue (KDS)} \longrightarrow \text{Recipe FIFO Stock} \longrightarrow \text{Bazar & Supplier Ledger} \longrightarrow \text{Cash Closing & Reports}$$

Every customer order directly drives kitchen preparation, depletes raw ingredients using FIFO purchase batches, and reconciles against the daily cashbook and supplier liabilities.

---

## 2. Target Segments & User Personas

### 2.1 Customer Segments
1. **Neighborhood Delivery Diners**:
   - *Needs*: Fast mobile ordering, transparent fixed delivery fees for their specific area, seamless bKash/Cash on Delivery checkout without mandatory password creation.
   - *Pain Points*: Frustrating multi-step account registrations, hidden delivery surcharges, lack of order status clarity.
2. **Takeaway & Counter Pickup Customers**:
   - *Needs*: Ability to pre-order food online for quick counter pickup on the way home, skipping phone call hold times.
   - *Pain Points*: Arriving at the restaurant only to find the item sold out or waiting 25 minutes standing at the counter.
3. **Dine-In Guests**:
   - *Needs*: Rapid table billing, accurate bill itemization, flexible payment options (Cash, Card, bKash split bills).

### 2.2 Operational Staff Personas
1. **Front-of-House Cashier**:
   - *Needs*: Blazing-fast POS keypad, instant table status, clear payment method buttons, 5-minute end-of-day closing.
   - *Pain Points*: Complex software forms that slow down rush-hour queues; confusing closing math when cash and bKash are mixed together.
2. **Kitchen Chef / Prep Cook**:
   - *Needs*: Glanceable kitchen display with high contrast, large item text, cooking notes (e.g., "no mayo", "extra spicy"), and clear order age indicators.
   - *Pain Points*: Illegible handwritten paper chits, lost tickets, uncoordinated verbal shouts from cashiers.
3. **Restaurant Owner / General Manager**:
   - *Needs*: Total visibility into real gross profit (Net Sales minus true FIFO ingredient costs), accurate supplier debts (Mirpur Market, poultry, beverage vendors), and tamper-evident audit logs.
   - *Pain Points*: Shrinkage, unaccounted bazar expenses, cash shortages blamed on "unrecorded costs", inflated paper profits that don't match bank balances.

---

## 3. Core Differentiation Strategy

```
Traditional Disconnected Tools:
[Online Order] ──(Disconnected)──► [Counter POS] ──(Paper Slip)──► [Kitchen]
                                        ▲
[Paper Bazar Book] ──(Manual)──► [Cash Drawer] ──(Guesswork)──► [Profit Estimate]

The Unified Classio Ecosystem:
┌─────────────────┐       ┌─────────────────┐
│ Customer Web    │       │ POS Terminal    │
│ (Guest Checkout)│       │ (Dine/Take/Del) │
└────────┬────────┘       └────────┬────────┘
         │                         │
         └───────────┬─────────────┘
                     ▼
       ┌───────────────────────────┐
       │ Central Express/Mongo Core│
       └─┬─────────────┬─────────┬─┘
         │             │         │
         ▼             ▼         ▼
  ┌────────────┐ ┌──────────┐ ┌────────────────┐
  │Kitchen KDS │ │FIFO Stock│ │Bazar & Supplier│
  │(Real-time) │ │(Batch COG│ │Ledger + Cashbook│
  └────────────┘ └──────────┘ └───────┬────────┘
                                      ▼
                             ┌────────────────┐
                             │Daily Closing & │
                             │True P&L Reports│
                             └────────────────┘
```

### Key Differentiators:
1. **Bilingual by Design**: Natural Bengali (বাংলা) and English interfaces ensuring zero language friction for local kitchen cooks and Bangladeshi consumers.
2. **Authentic Bazar & Expense Alignment**: Native support for real local restaurant sheets (Mirpur Market, Chicken, Mojo, Frutika, Bread Buns, Staff Lunch / Launch).
3. **FIFO Ingredient Costing at Order Confirmation**: Eliminates fictional cost averages; calculates exact Cost of Goods Sold (COGS) based on actual purchase batches.
4. **Strict Financial Discipline**: Clean architectural boundary between Sales Revenue, Drawer Cash, and Accrual Profit.
5. **No 3rd-Party Marketplace Commission**: Enables Classio to capture 100% of its customer delivery margin.

---

## 4. Product Success Metrics

*Note: In accordance with the Master Project Rules, current baseline values are NOT invented. Measurable KPIs and formulas are defined for post-launch tracking:*

| Metric | Target Direction | Formula / Definition | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Online Checkout Completion Rate** | $\ge 75\%$ | $\frac{\text{Completed Orders}}{\text{Checkout Initiations}} \times 100$ | Measures mobile checkout friction and guest checkout effectiveness. |
| **POS Order Entry Time** | $\le 15 \text{ seconds}$ | Timestamp from first item click to ticket submission | Ensures front-of-house counter speed during rush periods. |
| **Kitchen Order Fulfillment Time** | $\le 18 \text{ minutes}$ | Timestamp from `Confirmed` to `Ready` | Tracks kitchen throughput and cooking bottlenecks. |
| **Daily Cash Closing Variance** | $\le 0.5\% \text{ of cash sales}$ | $\frac{|\text{Counted Cash} - \text{Expected Cash}|}{\text{Cash Sales}} \times 100$ | Monitors cashier drawer accuracy and prevents unrecorded leakage. |
| **Ingredient Stock Discrepancy Rate** | $\le 3\%$ | $\frac{|\text{Physical Count} - \text{System FIFO Stock}|}{\text{Total Stock Consumed}} \times 100$ | Validates recipe portion adherence and flags kitchen wastage/theft. |
| **Manual Payment Verification Time** | $\le 3 \text{ minutes}$ | Timestamp from customer `trxId` submit to Cashier approval | Eliminates order confirmation lag for digital payments (bKash/Nagad). |

---

## 5. Strategic Risks & Mitigation Strategy

| Risk Category | Specific Risk | Technical & Operational Mitigation |
| :--- | :--- | :--- |
| **Operational** | Kitchen staff ignores screen or forgets to advance order statuses. | High-contrast visual timers with audio/color alerts; touch-friendly 1-click status advances. |
| **Data Integrity** | Bazar purchases logged late, causing orders to trigger insufficient-stock alerts. | Audited managerial override mechanism allowing negative stock reconciliation with alert banner. |
| **Financial** | Cashier records expenses under wrong categories or forgets petty cash slips. | Dropdown expense categorization mapped to verified source categories; required recipient & voucher field. |
| **Network Reliability** | Internet drops during POS counter billing or customer checkout. | Resilient client-side caching; optimistic local cart; auto-reconnect polling for kitchen queue. |
| **Security** | Staff tampering with historical closing numbers or granting unapproved discounts. | Immutable daily closing records; linked post-closing adjustments; strict RBAC and audit logging. |
