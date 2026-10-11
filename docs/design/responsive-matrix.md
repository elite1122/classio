# Classio Restaurant Management System — Responsive Behavior Matrix

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Viewport Breakpoints, Layout Reflow, Touch Adaptation, and Bengali Typography Handling

---

## 1. Breakpoint Architecture

Classio uses standard responsive breakpoints matching Tailwind CSS conventions, optimized for modern mobile devices, restaurant touch tablets, and desktop workstations:

| Breakpoint Name | Viewport Width | Typical Target Device in Classio Operations |
| :--- | :--- | :--- |
| **Mobile (`sm`)** | $375\text{px} - 639\text{px}$ | Customer smartphones (iPhone, Android) browsing menu and checking out |
| **Large Mobile (`md`)**| $640\text{px} - 767\text{px}$ | Large smartphones / Mini-tablets |
| **Tablet (`lg`)** | $768\text{px} - 1023\text{px}$ | Kitchen KDS wall-mounted tablets, portable POS ordering tablets |
| **Desktop / POS (`xl`)**| $1024\text{px} - 1279\text{px}$| Fixed counter touchscreen POS terminals, admin laptops |
| **Wide Desktop (`2xl`)**| $\ge 1280\text{px}$ | Admin management workstations, multi-column reporting monitors |

---

## 2. Screen-by-Screen Responsive Transformation Matrix

### 2.1 Customer Food Ordering Web View (`/menu`)
- **Mobile ($375\text{px} - 767\text{px}$)**:
  - Header collapses to Logo + Bengali/EN toggle + Cart icon.
  - Category navigation converts to horizontal touch-scrollable pill row with hidden scrollbars.
  - Food items display in a **single column** ($375\text{px}$) or **two columns** ($480\text{px}+$); compact card layout with side thumbnail.
  - Active cart renders as a **sticky bottom bar** (`🛒 2 Items | ৳ 500 [View Cart]`); tapping opens a full-height animated bottom sheet drawer.
- **Tablet ($768\text{px} - 1023\text{px}$)**:
  - Food items display in **2 to 3 column grid**.
  - Cart opens as a slide-over modal drawer from the right edge.
- **Desktop ($\ge 1024\text{px}$)**:
  - Food items display in **3 to 4 column grid**.
  - Optional split layout: Menu on left (70% width), persistent live cart sidebar on right (30% width).

### 2.2 Customer 1-Page Checkout (`/checkout`)
- **Mobile ($375\text{px} - 767\text{px}$)**:
  - Stacks into a clean, single vertical column:
    1. Fulfillment & Area Selector
    2. Customer Name, Phone & Address
    3. Order Items Summary (collapsible accordion)
    4. Payment Method Selection (Radio cards with clear bKash box)
    5. Full-width sticky "Place Order" button pinned at viewport bottom.
- **Desktop ($\ge 1024\text{px}$)**:
  - Side-by-side 2-column layout: Form inputs on left (60%), sticky Order Summary and Payment card on right (40%).

### 2.3 POS / Cashier Screen (`/pos`)
- **Tablet ($768\text{px} - 1023\text{px}$)**:
  - Left category bar uses icons with compact text.
  - Center grid displays items in 3 columns with minimum $52\text{px} \times 52\text{px}$ touch targets.
  - Right order sidebar collapses into a slide-over bill panel or occupies 35% of the screen.
- **Desktop / Touch Terminal ($\ge 1024\text{px}$)**:
  - Full 3-column split view:
    - Left column: Category tiles ($180\text{px}$ width).
    - Center area: 4-to-5 column item touch grid.
    - Right area: Fixed active order summary with large keypad and payment triggers ($340\text{px}$ width).

### 2.4 Kitchen Display System (`/kitchen/queue`)
- **Tablet / Mounted Monitor ($768\text{px} - 1279\text{px}$)**:
  - Renders 2 to 3 ticket cards side-by-side.
  - Full touch targets ($60\text{px}$ card footer button).
- **Wide Display ($\ge 1280\text{px}$)**:
  - Renders 4 to 5 ticket cards per row with horizontal flow, auto-sorting delayed orders to the far left.

### 2.5 Admin Data Tables & Reports (`/admin/*`)
- **Mobile ($375\text{px} - 767\text{px}$)**:
  - Complex tables (Bazar inventory, supplier ledgers, audit logs) transform from tabular grid to **stacked card list view** to eliminate awkward horizontal scrolling.
  - Summary KPI cards stack vertically (1 card per row).
- **Desktop ($\ge 1024\text{px}$)**:
  - Full multi-column data tables with sticky headers, inline sort chips, and dense row spacing.
  - KPI cards display in a 4-column top row.

---

## 3. Bilingual (Bengali & English) Layout Expansion Rules

Bengali text features conjunct consonants and vowel signs (য-ফলা, রেফ, হসন্ত) that can cause layout clipping if not budgeted in the layout tokens.

| Design Element | English (EN) Baseline | Bengali (বাংলা) Behavior | Mitigation Rule in CSS |
| :--- | :--- | :--- | :--- |
| **Button Text** | `"Add to Cart"` | `"কার্টে যোগ করুন"` | Add $+18\text{px}$ horizontal button padding; use `whitespace-nowrap`. |
| **Category Pill** | `"Chicken Platters"` | `"চিকেন প্ল্যাটার্স"` | Allow auto-width chips with flex wrap or horizontal touch-scroll. |
| **Status Badge** | `"Verification Pending"`| `"যাচাই প্রক্রিয়াধীন"` | Ensure badge container has `min-height: 24px` and line-height $1.4$ to prevent top/bottom clipping of matra/hasanta. |
| **Table Headers** | `"Remaining Due"` | `"অবশিষ্ট বকেয়া"` | Set table header `min-width: 110px`; never truncate with ellipsis. |
| **Typography Line Height** | `leading-normal` (1.5) | `leading-relaxed` (1.625)| Increase line-height slightly when language is Bengali to guarantee accent visibility. |
