# Classio Restaurant Management System — Component Inventory & Catalog

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Reusable UI Primitives, Specialized Surface Modules, and Accessibility Contracts

---

## 1. Global UI Primitives (Design System Core)

### 1.1 `Button`
- **Variants**:
  - `primary`: Filled amber background (`#F59E0B`), dark text (`#000000`), bold font. Main CTA.
  - `secondary`: Subtle dark surface (`#27272A`), white text, 1px border. Secondary actions.
  - `danger`: Muted crimson background (`rgba(239, 68, 68, 0.15)`), red text (`#EF4444`). Destructive actions.
  - `ghost`: Transparent background, hover highlight.
- **Sizes**: `sm` (32px), `md` (40px), `lg` (48px), `touch` (56px for POS).
- **Props**: `isLoading`, `isDisabled`, `leftIcon`, `rightIcon`, `variant`, `size`, `ariaLabel`.
- **Accessibility**: Native `<button>`, `role="button"`, `aria-busy` when loading, visible focus ring.

### 1.2 `Input` / `TextField`
- **Variants**: Default, with left icon, with right action button, error state.
- **Props**: `label`, `error`, `helperText`, `isOptional`, `id`, `name`, `type`, `value`, `onChange`.
- **Accessibility**: Connected `<label htmlFor="...">`, `aria-invalid="true"` when error is present, `aria-describedby` linked to helper text.

### 1.3 `Badge` / `StatusPill`
- **Variants**:
  - `success` (Emerald): Paid, Ready, Fulfilled, Low Variance.
  - `warning` (Amber): In Preparation, Verification Pending, Medium Stock.
  - `danger` (Red): Cancelled, Shortage, Depleted Stock, High Variance.
  - `info` (Blue): Confirmed, Queued, Dine-in.
  - `mascot` (Crimson): "Matha Nosto" runaway best-seller.
  - `neutral` (Zinc): Takeaway, Draft, Inactive.
- **Props**: `variant`, `dot` (boolean indicator dot), `children`.

### 1.4 `Modal` / `Dialog`
- **Props**: `isOpen`, `onClose`, `title`, `description`, `children`, `footerButtons`, `size` (`sm`, `md`, `lg`, `xl`).
- **Accessibility**: Focus trap inside modal, `Escape` key close, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.

### 1.5 `DataTable`
- **Features**: Sortable headers, sticky table header, dense row option, empty state, pagination, responsive scroll container.
- **Props**: `columns`, `data`, `isLoading`, `emptyMessage`, `onRowClick`, `keyExtractor`.

---

## 2. Customer Website Components

### 2.1 `FoodCard`
- **Purpose**: Displays an authentic Classio menu item (Thai Soup, Burger, Chow Mein, etc.).
- **Elements**: Dish photo, title (EN/BN), description, price (`৳ 250`), "Matha Nosto" badge if applicable, availability indicator, and an "Add to Cart" button.
- **Sold Out State**: Image dimmed, "স্টক শেষ / Sold Out" overlay, Add button disabled.

### 2.2 `CategoryPills`
- **Purpose**: Horizontal scrollable chips for fast menu navigation (e.g., All, Soups, Burgers, Platters, Drinks).
- **Behavior**: Clicking a pill scrolls directly to that category anchor with smooth scroll. Active pill highlighted in amber.

### 2.3 `FulfillmentSelector`
- **Purpose**: Pinned toggle on home/menu allowing customer to switch between:
  - `Takeaway / Pickup` (৳0 fee)
  - `Home Delivery` (prompts area selection)

### 2.4 `DeliveryAreaSelector`
- **Purpose**: Dropdown rendering admin-configured delivery areas with snapshot fees (e.g., "Pallabi — ৳60", "Mirpur 10 — ৳50").
- **Behavior**: Selection updates the order summary delivery fee immediately.

### 2.5 `CartDrawer` / `BottomCartBar`
- **Mobile**: Sticky bottom pill showing item count and total (`৳ 520`), expanding to a full-height bottom sheet.
- **Desktop**: Slide-over right drawer.
- **Controls**: `+` and `-` quantity steppers, item removal, special note text input per item.

### 2.6 `LanguageSwitch`
- **Purpose**: Prominent toggle button in navbar switching between বাংলা (BN) and English (EN) instantly without reload, persisting choice in `localStorage`.

---

## 3. POS & Cashier Components

### 3.1 `PosTouchGrid`
- **Purpose**: High-speed touch layout designed for cashiers.
- **Structure**: Left category sidebar (large tiles) + center item grid (touch cards with prices and instant add).

### 3.2 `PosOrderSidebar`
- **Purpose**: Persistent right-hand panel displaying active bill:
  - Table number / Order type badge
  - Line items with single-tap quantity increment/decrement
  - Subtotal, Discount button, Delivery Fee, Net Total
  - Big action buttons: `Cash`, `bKash / Card`, `Print Bill`

### 3.3 `DiscountModal`
- **Purpose**: Modal for applying bill discounts.
- **Behavior**: Cashier enters percentage or amount; displays maximum allowable cashier discount threshold. If amount exceeds threshold, displays manager elevation PIN input.

### 3.4 `StockWarningModal`
- **Purpose**: Triggered when a cashier attempts to confirm an order with insufficient ingredient stock.
- **Behavior**: Displays ingredient shortfall details and requires an explicit audited reason before overriding.

---

## 4. Kitchen Display (KDS) Components

### 4.1 `KdsTicketCard`
- **Purpose**: High-contrast, glanceable order card for cooks.
- **Card Header**:
  - Order Reference (e.g., `#CLS-89`)
  - Order Type badge (Dine-in Table 4 / Delivery / Takeaway)
  - Elapsed Time Badge (Green $< 10$m, Yellow $10-18$m, Red $> 18$m)
- **Card Body**:
  - Big bold item lines: `1x Burger`, `2x Chicken Fry`
  - Highly visible highlighted special requests (e.g., `⚠️ No Mayo`, `⚠️ Extra Spicy`)
- **Card Footer**:
  - Full-width tap button: `Start Cooking` $\to$ `Mark Ready`

### 4.2 `KitchenOutputForm`
- **Purpose**: End-of-shift logging of unsold portions and leftovers based on the authentic Classio kitchen sheet.
- **Features**: List of 17 verified dishes, quantity inputs, notes, and tagging into "Matha Nosto" or "Ghumonto".

---

## 5. Admin & Financial Components

### 5.1 `KpiStatCard`
- **Purpose**: Dashboard metric block displaying key operational figures (Net Sales, Active Orders, Cash In Hand, Stock Alerts).
- **Features**: Clear metric definition tooltip, trend comparison, high contrast value display.

### 5.2 `BazarBillEntryForm`
- **Purpose**: Capturing daily market purchases from Mirpur Market, Chicken vendors, and beverage suppliers.
- **Features**: Dynamic line item row addition, vendor selector with loaded previous due balance, instant total calculation, and immediate drawer cash payment field.

### 5.3 `CashClosingSummaryCard`
- **Purpose**: Visual presentation of end-of-day drawer closing math.
- **Features**: Step-by-step breakdown (Opening Cash $+$ Cash Sales $-$ Cash Expenses $-$ Supplier Cash Paid $=$ Expected Cash), Counted Cash entry, and Shortage/Surplus variance badge.

### 5.4 `ClosingAdjustmentModal`
- **Purpose**: Post-closing discrepancy correction tool restricted to Owner.
- **Features**: Links adjustment directly to target closing ID, mandates written reason, and retains original closing numbers intact.
