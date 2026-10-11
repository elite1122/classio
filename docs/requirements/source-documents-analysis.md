# Classio Restaurant Management System — Source Documents Analysis

**Status:** Phase 0 Verified Deliverable  
**Date:** October 2026  
**Sources:** Inspected directly from original image files in `docs/source-docs/`

---

## 1. Overview of Received Files

| Filename | Type | Size | Verification Status |
| :--- | :--- | :--- | :--- |
| `docs/source-docs/Classio_Bazar_Inventory.png` | Sheet Image | 25.5 KB | **VERIFIED** — Complete table and field structure extracted |
| `docs/source-docs/Daily Kitchen Output & Leftovers.png` | Sheet Image | 33.8 KB | **VERIFIED** — Complete 17 menu items and field structure extracted |
| `docs/source-docs/logo.jpeg` & `assets/logo/logo.jpeg` | Brand Image | 55.7 KB | **VERIFIED** — Mascot, palette, and typography extracted |

---

## 2. Source Document 1: "CLASSIO BAZAR INVENTORY"

The source document establishes the exact daily purchasing, expense, and cash tracking workflow currently used by the restaurant.

### 2.1 Table Structure & Columns
1. **Header**: `Date: _____________`
2. **Main Table Columns**:
   - `Market` (Vendor / Category name)
   - `Quantity`
   - `Today's Bill`
   - `Previous Due`
   - `Total` ($= \text{Today's Bill} + \text{Previous Due}$)
   - `Bill`
   - `Paid`
   - `Remaining Due` ($= \text{Total} - \text{Paid}$)
3. **Pre-Printed Vendor / Item Rows**:
   1. `Mirpur Market` *(Key local market vendor for raw produce, vegetables, meat)*
   2. `Tea / Coffee` *(Beverage supplies)*
   3. `Chicken` *(Primary poultry protein)*
   4. `Coca-Cola` *(Bottled beverage inventory)*
   5. `Mojo` *(Bottled beverage inventory)*
   6. `Frutika` *(Juice beverage inventory)*
   7. `Tissue` *(Consumables / paper supplies)*
   8. `Water` *(Packaged mineral water)*
   9. `Bread Bun` *(Bakery / burger bun supplies)*
   10. `Launch` *(Staff meal / lunch expense — লাঞ্চ খরচ)*
   11. `Rent` *(Premise lease / rent)*
   12. `Others Bill` *(Utility / gas / electric bills)*
   13. `Others` *(Miscellaneous bazar supplies)*
   14. `Cash Received` *(Cash inflow / float / capital input)*
   15. `Total` *(Green summary row)*

### 2.2 Cash In Hand / Drawer Tracking
- `Previous Day Cash` *(Opening cash balance carried forward)*
- `Petty Cash` *(Dedicated petty cash reserve)*

### 2.3 Sales Tracking ("SELL INVENTORY")
- **Payment Methods Recorded**:
  - `1 Card` *(POS card machine swipes)*
  - `bKash` *(Mobile financial service)*
  - `Cash` *(Physical cash sales)*

### 2.4 End-of-Day Summary Metrics
- `Sales volume` *(Total sales count or revenue for the day)*
- `Cash After Expense` ($= \text{Cash Inflows} - \text{Cash Expenses}$)

---

## 3. Source Document 2: "CLASSIO Daily Kitchen Output & Leftovers"

The kitchen tracking sheet establishes the actual product menu items prepared in the kitchen, portion leftovers, and performance metrics.

### 3.1 Main Kitchen Output Table
Columns: `Item` | `Quantity` | `Notes / Details`

**Authentic Verified Classio Menu Items**:
1. `Thai Soup`
2. `Wonton`
3. `Chicken Fry`
4. `Burger`
5. `Club Sandwich`
6. `Sub Sandwich`
7. `Chicken Shawarma`
8. `Meat Box`
9. `Baked Pasta`
10. `Chicken Chow Mein`
11. `Chicken Tenders`
12. `Chicken Tehari`
13. `Chicken Sizzling`
14. `BBQ Chicken`
15. `Masala Chicken`
16. `Mexican Chicken`
17. `Chicken Wings`

### 3.2 Performance Tracking ("Hall of Fame: Weird & Sleepy Products")
- **`Matha Nosto Product 🤯`**: Bengali colloquial term for top runaway best-sellers, high-velocity dishes, or viral hits.
- **`Ghumonto Product 😴`**: Bengali colloquial term ("ঘুমন্ত প্রোডাক্ট") for slow-moving, low-turnover, or sleeping dishes needing promotion or recipe retirement.

---

## 4. Source Document 3: Classio Visual Identity & Logo

### 4.1 Mascot & Symbolism
- Circular badge with crisp white and warm orange concentric rings.
- Mascot: A **crimson red ninja chef** wearing a chef's hat, holding a chef's knife in the right hand and a dining fork in the left hand, with focused ninja eyes.
- Typography: "Classio" rendered in an energetic white script font.

### 4.2 Brand Color Palette
- **Deep Obsidian / Charcoal**: `#0B0B0B` (Dominant backdrop, dark mode surfaces, sleek restaurant aesthetic)
- **Culinary Amber / Tangerine Orange**: `#F59E0B` / `#FFA500` (Warm appetizing accents, badges, primary CTA highlights)
- **Crimson Mascot Red**: `#E11D48` / `#EF4444` (Action badges, urgency, signature branding)
- **Crisp Snow White**: `#FFFFFF` (High contrast typography, icons)
- **Soft Slate / Cream**: `#F3F4F6` (Card backgrounds in light mode, clean table contrast)
