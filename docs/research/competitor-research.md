# Classio Restaurant Management System — Competitor & Market Research

**Status:** Phase 1 Deliverable  
**Date:** October 2026  
**Scope:** Benchmarking Online Ordering UX, POS Operations, Kitchen Queues, and Inventory Systems

---

## 1. Research Methodology & Governance

In compliance with the Master Project Rules:
- All competitor observations below are derived from verified official product pages and documented feature sets accessed in October 2026.
- **Verified Observations** are strictly separated from **Recommendations for Classio**.
- No competitor trademark, layout, or proprietary brand asset is copied.

---

## 2. Competitor Benchmarking Matrix

### 2.1 Restaurant Online Ordering Systems

#### System 1: Toast Takeout / Toast Online Ordering
- **Source URL**: `https://www.toasttab.com/online-ordering`
- **Access Date**: October 2026
- **Observed Features**:
  - Direct integration between online ordering and the central POS/KDS without intermediary tablet re-entry.
  - Real-time item availability status ("86'd" items instantly blocked online).
  - Hierarchical menu groupings (Category → Item → Modifiers / Notes).
  - Support for scheduled ordering, curbside, counter takeaway, and internal/external delivery zones.
  - Upsell prompts and order volume throttling during peak kitchen congestion.
- **Specific Lessons for Classio**:
  - Eliminates "swivel chair" operations: Online orders must flow directly into the kitchen queue once confirmed by cashier/system.
  - Menu price and item availability must be driven by a single authoritative database source, eliminating mismatches between counter and online offerings.

#### System 2: GloriaFood (Oracle Food & Beverage)
- **Source URL**: `https://www.gloriafood.com/online-ordering-system`
- **Access Date**: October 2026
- **Observed Features**:
  - Frictionless, single-page mobile-first checkout design.
  - Mandatory guest checkout option: Customers are not forced to register an account or create a password before ordering.
  - "Tunnel vision" checkout UX: Removes extraneous navigation bars and decorative distractions once the customer begins entering delivery details.
  - Simple fulfillment selector (Pickup vs. Delivery) pinned prominently at the top of the menu.
- **Specific Lessons for Classio**:
  - In the Bangladeshi consumer market, forcing customer sign-up causes massive checkout abandonment. Guest checkout must be the default, prominent path, with optional account creation post-order.
  - Mobile checkout must be fast, requiring minimum taps: Phone number, delivery address, delivery area dropdown, and payment method.

#### System 3: Foodpanda Bangladesh (Local Delivery Standard)
- **Source URL**: `https://www.foodpanda.com.bd`
- **Access Date**: October 2026
- **Observed Features**:
  - Visual category pills for quick filtering (e.g., Soups, Burgers, Platters, Snacks).
  - Highly visible dish badges (e.g., "Popular", "Must Try").
  - Fixed delivery fees based on defined geographic delivery zones.
  - Cash on Delivery (COD) and bKash payment as standard checkout methods.
- **Specific Lessons for Classio**:
  - Classio's customer website should incorporate familiar local UX conventions: category quick-jump chips, clear delivery area selection with transparent fixed delivery fees, and localized payment options (Cash, bKash, Nagad).
  - Classio can leverage its unique "Matha Nosto" (crazy popular) badges from the kitchen sheet to create local, appetizing appeal without third-party commission fees.

---

### 2.2 Restaurant POS & Back-of-House Systems

#### System 4: Petpooja Restaurant POS & Inventory
- **Source URL**: `https://www.petpooja.com/pos`
- **Access Date**: October 2026
- **Observed Features**:
  - Tailored for South Asian restaurant workflows: handles raw material bazar purchases, local vendors, and multi-channel billing.
  - Recipe-based stock deduction: Deducts raw materials automatically from stock based on the Bill of Materials (BOM) when items are billed.
  - Daily Cash Closing workflow: Designed to complete within 5 minutes, matching system totals against drawer cash count, logging petty cash expenses, and highlighting shortages/surpluses.
  - Daily Stock Closing Tracker to identify physical inventory variance.
- **Specific Lessons for Classio**:
  - Validates Classio's exact daily operational model: Bazar records (Mirpur Market, Chicken, Bread Buns) must directly link to ingredient batches.
  - Daily cash closing must present clear, auto-calculated expected cash figures so the cashier can enter counted physical cash and record variance justifications in minutes.

#### System 5: Square for Restaurants & Square KDS
- **Source URL**: `https://squareup.com/us/en/point-of-sale/restaurants`
- **Access Date**: October 2026
- **Observed Features**:
  - High-contrast, tactile POS touch grid optimized for rapid cashier keystrokes.
  - Digital Kitchen Display System (KDS) replacing paper kitchen slips:
    - Color-coded ticket timers (e.g., green < 5m, yellow 5–10m, red > 10m).
    - Single-tap status advancement from queue to prep to complete.
    - Role segregation: Kitchen screens contain zero financial revenue figures.
- **Specific Lessons for Classio**:
  - POS grid must use large touch targets (minimum 48px hit areas) to facilitate sub-5-second order entry.
  - KDS requires glanceable typography with clear visual elapsed-time alerts so chefs know which orders have been waiting the longest.

#### System 6: Lightspeed Restaurant POS & Inventory
- **Source URL**: `https://www.lightspeedhq.com/pos/restaurant/`
- **Access Date**: October 2026
- **Observed Features**:
  - Dedicated Purchase Order and supplier ledger workflow.
  - Separation between receiving a goods shipment (stock increase) and settling a vendor invoice (financial payment).
  - Par-level low-stock thresholds with proactive restock warnings.
  - Detailed audit logs tracking managerial overrides, discounts, and voids.
- **Specific Lessons for Classio**:
  - Critical distinction: Entering a Bazar purchase bill must not automatically subtract cash; supplier settlement must be an independent event.
  - Managerial discount overrides and insufficient stock overrides must generate explicit audit records with actor IDs and reasons.

---

## 3. Synthesis of Critical Product Insights

| Domain | Industry Standard Benchmark | Classio Implementation Strategy |
| :--- | :--- | :--- |
| **Customer Ordering** | Mobile-first single-page checkout; guest checkout default. | Seamless bilingual (Bengali/English) mobile ordering; guest checkout; area fee snapshot. |
| **POS Speed** | Touch-friendly grid; sub-3-click order entry. | Dedicated POS layout for Dine-in (tables), Takeaway, and Delivery; discount limits. |
| **Kitchen Operations** | Glanceable digital cards with elapsed timers. | Confirmed-order queue, elapsed time badges, single-touch state transitions, kitchen output logging. |
| **Inventory Costing** | Automated recipe BOM deduction; batch tracking. | FIFO purchase batch consumption deducted at Order Confirmation; immutable movement ledger. |
| **Daily Accounting** | Strict distinction between bill liability and cash out. | Mirpur Bazar purchase bills update supplier ledgers; cash closing isolates physical drawer cash. |
| **Security & Audits** | Role segregation; audit trails on all sensitive events. | Owner/Cashier/Kitchen RBAC; immutable closing adjustments; audit logging for all overrides. |
