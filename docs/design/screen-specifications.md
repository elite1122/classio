# Classio Restaurant Management System — Screen Specifications & Wireframes

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Annotated Low-Fidelity Layouts, Interactive Controls, and State Blueprints

---

## 1. Screen 1: Customer Menu & Ordering Web View (`/menu`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO LOGO]     [Home]  [Menu]  [Track Order]          [BN | EN]  [Cart(2)]│
├─────────────────────────────────────────────────────────────────────────────┤
│  [ Banner: Craving Authentic Delights? | Takeaway (৳0) | Home Delivery ]    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Categories:  [All] [Soups] [Burgers] [Pastas] [Chicken Platters] [Beverages] │
├─────────────────────────────────────────────────────────────────────────────┤
│  🔍 Search delicious items...                           [Filter: Available] │
│                                                                             │
│  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  │ [Image: Thai Soup]   │  │ [Image: Beef Burger] │  │ [Image: Baked Pasta] │
│  │ Thai Soup            │  │ Classio Burger       │  │ Baked Pasta          │
│  │ ৳ 220    [Matha Nosto]│  │ ৳ 280   [Matha Nosto]│  │ ৳ 320                │
│  │ Rich soup with prawn │  │ Juicy patty & cheese │  │ Oven-baked creamy... │
│  │ [  + Add to Cart  ]  │  │ [  + Add to Cart  ]  │  │ [  + Add to Cart  ]  │
│  └──────────────────────┘  └──────────────────────┘  └──────────────────────┘
│                                                                             │
│  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  │ [Image: Chicken Fry] │  │ [Image: Tehari]      │  │ [Image: Shawarma]    │
│  │ Chicken Fry (2 pcs)  │  │ Chicken Tehari       │  │ Chicken Shawarma     │
│  │ ৳ 190                │  │ ৳ 240                │  │ ৳ 160                │
│  │ Crispy golden crust  │  │ Aromatic mustard rice│  │ Wrapped spiced roll  │
│  │ [  + Add to Cart  ]  │  │ [  + Add to Cart  ]  │  │ [  + Add to Cart  ]  │
│  └──────────────────────┘  └──────────────────────┘  └──────────────────────┘
├─────────────────────────────────────────────────────────────────────────────┤
│ [Mobile Sticky Bottom Pill]: 🛒 2 Items | Total: ৳ 500  ──► [View Cart & Pay]│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Annotations & Behavior:
- **Header**: Contains Classio circular logo, primary navigation links, language toggle (বাংলা/EN), and shopping cart pill badge with live item count.
- **Fulfillment Pill Toggle**: Allows instantaneous switching between Takeaway (৳0) and Home Delivery.
- **Item Cards**: Displays high-contrast dish title, price in BDT (৳), description, and availability badge. Items tagged as top sellers render the crimson mascot badge: `[Matha Nosto 🤯]`.
- **Add to Cart**: Single-click adds item. Triggers micro-bounce animation on cart icon and opens mobile bottom drawer if on small viewport.

---

## 2. Screen 2: Customer 1-Page Express Checkout (`/checkout`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ← Back to Menu                       CLASSIO CHECKOUT                      │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ 1. FULFILLMENT & CONTACT             │ 3. ORDER SUMMARY                     │
│                                      │                                      │
│ Mode: [ (•) Delivery  ( ) Pickup ]   │ 1x Thai Soup               ৳ 220     │
│                                      │ 1x Classio Burger          ৳ 280     │
│ Select Area:                         │    (Note: Extra spicy)               │
│ [ Mirpur-10 (Delivery Fee: ৳ 50) ▼ ] │ ──────────────────────────────────── │
│                                      │ Subtotal:                  ৳ 500     │
│ Customer Name:                       │ Delivery Fee (Mirpur-10):  ৳  50     │
│ [ Tanvir Ahmed                     ] │ ──────────────────────────────────── │
│ Phone Number:                        │ Total Payable:             ৳ 550     │
│ [ 01712-XXXXXX                     ] │                                      │
│ Delivery Address:                    │ 4. PAYMENT METHOD                    │
│ [ House 12, Road 4, Block B        ] │                                      │
│ Order Notes (Optional):              │ ( ) Cash on Delivery                 │
│ [ Call before arrival              ] │ (•) bKash (Send Money / Payment)     │
│                                      │ ( ) Nagad                            │
│ 2. OPTIONAL ACCOUNT                  │ ( ) Card on Delivery                 │
│ [ ] Create account for faster order  │                                      │
│                                      │ ┌──────────────────────────────────┐ │
│                                      │ │ Send ৳550 to bKash: 01700-112233 │ │
│                                      │ │ Enter Transaction ID (TrxID):    │ │
│                                      │ │ [ 8A72B9XQ1                 ]    │ │
│                                      │ └──────────────────────────────────┘ │
│                                      │                                      │
│                                      │ [ PLACE ORDER NOW (৳ 550) ──►      ] │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

### Annotations & Behavior:
- **Single Page Flow**: Customer does not leave the page or click multi-step wizard tabs; all sections visible simultaneously.
- **Delivery Area Selector**: Selecting an area immediately recalculates and locks the delivery fee snapshot in the summary column.
- **Guest Checkout**: Guest mode is default. Optional checkbox allows user to add a password to register without interrupting the checkout flow.
- **Digital Payment Guidance**: Selecting bKash displays clear account instructions and prompts for TrxID.

---

## 3. Screen 3: POS / Cashier Touch Terminal (`/pos`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO POS] [Table 4 | Dine-in ▼] [Search dish... 🔍] [Shift Cash: ৳24,500]│
├──────────────────────────┬──────────────────────────┬───────────────────────┤
│ CATEGORIES               │ ITEMS GRID (TOUCH TILES) │ CURRENT ORDER #108    │
│                          │                          │                       │
│ [All Items]              │ ┌──────────────┐ ┌──────┐│ Table: 4 (Dine-in)    │
│ [Soups & Starters]       │ │ Thai Soup    │ │Wonton││ Cashier: Rafiq        │
│ [Burgers & Sandwiches]   │ │ ৳ 220        │ │৳ 180 ││ ───────────────────── │
│ [Pasta & Chow Mein]      │ └──────────────┘ └──────┘│ 1x Thai Soup    ৳ 220 │
│ [Chicken Platters]       │ ┌──────────────┐ ┌──────┐│    [-]  1  [+]  [🗑️]   │
│ [Beverages]              │ │ Classio Burg │ │C.Fry ││ 2x Classio Burg ৳ 560 │
│                          │ │ ৳ 280        │ │৳ 190 ││    [-]  2  [+]  [🗑️]   │
│                          │ └──────────────┘ └──────┘│ 1x Coca-Cola    ৳  40 │
│                          │ ┌──────────────┐ ┌──────┐│ ───────────────────── │
│                          │ │ Chicken Chow │ │MeatBx││ Subtotal:       ৳ 820 │
│                          │ │ ৳ 260        │ │৳ 250 ││ Discount:       [ -৳20]│
│                          │ └──────────────┘ └──────┘│ Delivery Fee:   ৳   0 │
│                          │                          │ Total:          ৳ 800 │
│                          │                          │ ───────────────────── │
│                          │                          │ [ CASH ]  [ bKash ]   │
│                          │                          │ [ CARD ]  [ NAGAD ]   │
│                          │                          │                       │
│                          │                          │ [CONFIRM & PRINT ──►] │
└──────────────────────────┴──────────────────────────┴───────────────────────┘
```

### Annotations & Behavior:
- **Left Column**: Wide category buttons ($64\text{px}$ touch height) for instant category filtering.
- **Center Grid**: Large touch tiles with bold item names and prices. Tapping any item adds it to the order immediately with pleasant tactile response.
- **Right Column (Active Bill)**: Always visible. Shows item stepper controls, notes, subtotal, discount trigger, and prominent payment buttons.
- **Discount Trigger**: Clicking `[Discount]` opens the modal; allows discount within cashier limit or requests manager PIN.

---

## 4. Screen 4: Kitchen Display System (`/kitchen/queue`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO KDS]       Queue: 4 Active Tickets       [Sound: 🔔 ON]  [14:32:05]│
├─────────────────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────┐  ┌──────────────────────┐  ┌─────────────────────┐ │
│ │ TICKET #104  [18:42] │  │ TICKET #106  [08:15] │  │ TICKET #108  [01:20]│ │
│ │ Table: 2 (Dine-In)   │  │ Online Delivery      │  │ Table: 4 (Dine-In)  │ │
│ │ 🔴 DELAYED (>15m)    │  │ 🟡 IN PREP (5-15m)   │  │ 🟢 NEW QUEUED       │ │
│ ├──────────────────────┤  ├──────────────────────┤  ├─────────────────────┤ │
│ │ 1x Baked Pasta       │  │ 2x Chicken Shawarma  │  │ 1x Thai Soup        │ │
│ │    ⚠️ Extra Cheese    │  │    ⚠️ Less Spicy      │  │ 2x Classio Burger   │ │
│ │ 1x BBQ Chicken       │  │ 1x Meat Box          │  │ 1x Coca-Cola        │ │
│ │ 1x Mexican Chicken   │  │ 1x Frutika           │  │                     │ │
│ ├──────────────────────┤  ├──────────────────────┤  ├─────────────────────┤ │
│ │ [ MARK READY (DONE)] │  │ [ MARK READY (DONE)] │  │ [ START COOKING ]   │ │
│ └──────────────────────┘  └──────────────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Annotations & Behavior:
- **High-Contrast Dark Theme**: Dark slate ground with ultra-bright text for 10-foot legibility across grease and steam.
- **Elapsed Time Header**: Color changes dynamically based on ticket age: Green ($<8\text{m}$), Amber ($8-15\text{m}$), Flashing Red ($>15\text{m}$).
- **Item Special Notes**: Framed in bright amber boxes with warning symbols so cooks never miss allergy or customization instructions.
- **Single-Tap Progression**: Big full-width footer button advances ticket from Queued $\to$ In Prep $\to$ Ready.

---

## 5. Screen 5: Bazar / Purchasing Entry (`/admin/purchases`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO ADMIN]   Menu | Orders | Inventory | [Bazar] | Closings | Reports  │
├─────────────────────────────────────────────────────────────────────────────┤
│ DAILY BAZAR & MARKET PURCHASING RECORD                       Date: 11/10/2026│
├─────────────────────────────────────────────────────────────────────────────┤
│ Vendor / Market:  [ Mirpur Market (Poultry & Raw Veg) ▼ ]                    │
│ Previous Due Balance:  ৳ 3,200                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│ LINE ITEMS:                                                                 │
│ ┌──────────────────────┬──────────┬──────────┬────────────┬───────────────┐ │
│ │ Item Name            │ Quantity │ Unit     │ Unit Price │ Total Bill    │ │
│ ├──────────────────────┼──────────┼──────────┼────────────┼───────────────┤ │
│ │ Chicken (Broiler)    │ 25       │ kg       │ ৳ 220      │ ৳ 5,500       │ │
│ │ Bread Bun            │ 60       │ pcs      │ ৳  15      │ ৳   900       │ │
│ │ Tissue Boxes         │ 10       │ pkts     │ ৳  65      │ ৳   650       │ │
│ └──────────────────────┴──────────┴──────────┴────────────┴───────────────┘ │
│ [ + Add Another Line Item ]                                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ FINANCIAL SETTLEMENT:                                                       │
│ Today's Bill Total:       ৳ 7,050                                           │
│ Previous Due:             ৳ 3,200                                           │
│ Total Payable:            ৳ 10,250                                          │
│ Immediate Cash Paid:     [ ৳ 6,000      ] (Drawn from Cash Drawer)          │
│ Remaining Due Balance:    ৳  4,250        (Carried forward in ledger)       │
│ Payment Method:          [ Cash Drawer ▼ ]  Voucher Reference: [ Memo #482 ]│
│                                                                             │
│ [ SAVE BAZAR RECORD & GENERATE FIFO BATCHES ──► ]                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Screen 6: Cashier Daily Closing (`/pos/closing`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO POS]                     CASHIER END-OF-DAY CLOSING                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ Cashier: Rafiqul Islam            Date: 11/10/2026          Shift: Day Close│
├─────────────────────────────────────────────────────────────────────────────┤
│ SYSTEM CALCULATED CASH FLOW:                                                │
│ (+) Opening Cash (Carried from yesterday):                 ৳  5,000         │
│ (+) Total Cash Sales collected at POS:                     ৳ 34,200         │
│ (+) Other Cash Inflows (Capital / Float):                  ৳      0         │
│ (-) Total Cash Operating Expenses (Petty cash / Launch):   -৳ 2,400         │
│ (-) Cash Paid to Suppliers (Mirpur Market bazar):          -৳ 6,000         │
│ (-) Cash Customer Refunds Disbursed:                       -৳   300         │
│ ─────────────────────────────────────────────────────────────────────────── │
│ (=) EXPECTED CLOSING CASH IN DRAWER:                       ৳ 30,500         │
├─────────────────────────────────────────────────────────────────────────────┤
│ PHYSICAL CASH DRAWER COUNT:                                                 │
│ Actual Counted Cash:     [ ৳ 30,450     ]                                   │
│ Variance:                -৳ 50 (SHORTAGE) 🔴                                │
│                                                                             │
│ Reason / Explanation (Mandatory for non-zero variance):                     │
│ [ Small coin round-off difference during peak evening rush.               ] │
│                                                                             │
│ ⚠️ Confirmation: Once finalized, this closing record is locked & IMMUTABLE.  │
│ Any subsequent correction will require an Owner Adjustment Record.          │
│                                                                             │
│ [ SUBMIT & FINALIZE DAILY CLOSING ──► ]                                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Screen 7: Managerial Reports & P&L (`/admin/reports`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [CLASSIO ADMIN]   FINANCIAL & MANAGERIAL PERFORMANCE REPORT                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ Period: [ Month of October 2026 ▼ ]   Channel: [ All Channels ▼ ]  [Export] │
├─────────────────────────────────────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────┐ │
│ │ GROSS SALES     │ │ NET SALES       │ │ FIFO COGS       │ │ GROSS PROFIT│ │
│ │ ৳ 485,000       │ │ ৳ 472,500       │ │ ৳ 212,625       │ │ ৳ 259,875   │ │
│ │ (Discounts: ৳12k│ │ (Refunds: ৳500) │ │ (45% Food Cost) │ │ (55% Margin)│ │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────┘ │
├─────────────────────────────────────────────────────────────────────────────┤
│ OPERATING EXPENSES (OPEX) BREAKDOWN:                                        │
│ - Staff Lunch / Launch:   ৳ 18,500        - Premise Rent:      ৳ 55,000     │
│ - Utilities & Gas:        ৳ 22,000        - Others & Supplies: ৳ 14,200     │
│ Total Operating OPEX:     ৳ 109,700       - Spoilage / Waste:  ৳  4,500     │
│ ─────────────────────────────────────────────────────────────────────────── │
│ ESTIMATED NET OPERATING PROFIT: ৳ 145,675                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ CASH DRAWER RECONCILIATION SUMMARY:                                         │
│ Total Cash Inflows: ৳ 320,000 | Total Cash Outflows: ৳ 240,000              │
│ Net Cash In Hand:   ৳  80,000 | Cumulative Closing Variance: -৳ 180 (0.05%)│
└─────────────────────────────────────────────────────────────────────────────┘
```
