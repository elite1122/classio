# Classio Restaurant Management System — Design Tokens & Design System

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Semantic Tokens, Color Palette, Typography Scales, Spacing, and Component States

---

## 1. Color Palette Tokens

The color palette directly references the authentic Classio logo: Obsidian black ground, warm golden amber accents, crimson mascot red, and clean high-contrast neutrals.

### 1.1 Brand Primary (Warm Golden Amber)
- `brand-primary-50`:  `#FFFBEB` (Subtle tint for light mode cards)
- `brand-primary-100`: `#FEF3C7` (Badge background)
- `brand-primary-200`: `#FDE68A` (Border highlight)
- `brand-primary-400`: `#FBBF24` (Hover state)
- `brand-primary-500`: `#F59E0B` **[Core Brand Primary — CTA Buttons, Active Tabs]**
- `brand-primary-600`: `#D97706` (Active / Pressed state)
- `brand-primary-700`: `#B45309` (Dark borders / Deep accents)

### 1.2 Brand Secondary & Mascot Crimson (Ninja Red)
- `brand-crimson-100`: `#FFE4E6` (Urgent alert background)
- `brand-crimson-500`: `#F43F5E` (Badge / Mascot accent)
- `brand-crimson-600`: `#E11D48` **[Core Mascot Crimson — Critical Badges, Top Sellers]**
- `brand-crimson-700`: `#BE123C` (Pressed state)

### 1.3 Neutral & Dark Mode Surfaces (Obsidian & Charcoal)
- `surface-pitch`:     `#0B0B0B` (Root background for Customer Web & POS Dark Mode)
- `surface-subtle`:    `#121214` (Section container background)
- `surface-card`:      `#18181B` (Card surface / Modal dialogs)
- `surface-elevated`:  `#27272A` (Dropdowns / Tooltips / Hover cards)
- `border-subtle`:     `#27272A` (Subtle 1px card divider)
- `border-prominent`:  `#3F3F46` (Active inputs / Prominent borders)
- `text-primary`:      `#FFFFFF` (Main headings, high contrast labels)
- `text-secondary`:    `#A1A1AA` (Muted labels, descriptions, timestamps)
- `text-tertiary`:     `#71717A` (Placeholder text, disabled labels)

### 1.4 Semantic Feedback & Status Tokens
- **Success / Ready / Paid**:
  - `status-success-bg`:   `rgba(16, 185, 129, 0.12)` (`#064E3B` dark / `#ECFDF5` light)
  - `status-success-text`: `#10B981` (Emerald-500)
- **Warning / In Prep / Pending**:
  - `status-warning-bg`:   `rgba(245, 158, 11, 0.12)` (`#78350F` dark / `#FFFBEB` light)
  - `status-warning-text`: `#F59E0B` (Amber-500)
- **Danger / Cancelled / Shortage**:
  - `status-danger-bg`:    `rgba(239, 68, 68, 0.12)` (`#7F1D1D` dark / `#FEF2F2` light)
  - `status-danger-text`:  `#EF4444` (Red-500)
- **Info / Confirmed / Queued**:
  - `status-info-bg`:      `rgba(59, 130, 246, 0.12)` (`#1E3A8A` dark / `#EFF6FF` light)
  - `status-info-text`:    `#3B82F6` (Blue-500)

---

## 2. Typography System

### 2.1 Font Families
- **English Body & UI**: `Inter`, `Plus Jakarta Sans`, system-ui, sans-serif
- **Bengali (বাংলা) Body & UI**: `Hind Siliguri`, `Noto Sans Bengali`, sans-serif
- **Code / Monospace / Ticket**: `JetBrains Mono`, `Consolas`, monospace (used for order tokens, receipts, and monetary alignment)

### 2.2 Scale & Line-Heights
| Token | Font Size | Line Height | Recommended Usage |
| :--- | :--- | :--- | :--- |
| `text-xs` | 12px (0.75rem) | 16px (1.33) | Timestamps, micro badges, table meta |
| `text-sm` | 14px (0.875rem)| 20px (1.43) | Secondary labels, body copy, table cells |
| `text-base`| 16px (1.00rem)| 24px (1.50) | Default inputs, primary body, button labels |
| `text-lg` | 18px (1.125rem)| 28px (1.55) | Card titles, modal headers, POS item labels |
| `text-xl` | 20px (1.25rem) | 28px (1.40) | Section headings, total amounts |
| `text-2xl`| 24px (1.50rem) | 32px (1.33) | Page titles, major KPI numbers |
| `text-3xl`| 30px (1.875rem)| 36px (1.20) | Prominent metric values |
| `text-4xl`| 36px (2.25rem) | 40px (1.11) | Hero landing banners |

---

## 3. Spacing & Touch Dimensions

- **Base Unit**: `4px` grid system.
- `space-1`: `4px` (Tight padding within badges)
- `space-2`: `8px` (Icon to label spacing, table row gap)
- `space-3`: `12px` (Card inner compact padding)
- `space-4`: `16px` (Standard card padding, default form gaps)
- `space-6`: `24px` (Section gaps, modal padding)
- `space-8`: `32px` (Major layout divisions)
- **Minimum Interactive Hit Target**:
  - Web Customer Buttons: `44px × 44px` minimum.
  - POS Cashier Touch Grid: `52px × 52px` minimum.
  - Kitchen Card Action Buttons: `60px` height for effortless gloved / wet finger taps.

---

## 4. Radii & Shadows

### 4.1 Border Radii
- `rounded-sm`: `4px` (Small badges, tags)
- `rounded-md`: `8px` (Form inputs, table borders, select menus)
- `rounded-lg`: `12px` (Cards, dialog containers, food item cards)
- `rounded-xl`: `16px` (Floating bottom sheets, modal dialogs)
- `rounded-full`: `9999px` (Avatars, pills, circular icon buttons)

### 4.2 Elevation & Shadows
- `shadow-sm`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)` (Subtle surface lift)
- `shadow-md`: `0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -2px rgba(0, 0, 0, 0.15)` (Cards, dropdowns)
- `shadow-lg`: `0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -4px rgba(0, 0, 0, 0.2)` (Modals, cart sheets)
- `glow-primary`: `0 0 15px rgba(245, 158, 11, 0.25)` (Active CTA accent in dark mode)

---

## 5. Standard Component Interaction States

Every component must visibly support all standard lifecycle states:
1. **Default**: Clear visual boundary, readable text contrast $\ge 4.5:1$.
2. **Hover**: Smooth brightness elevation (`+5%`), subtle border transition.
3. **Focus-Visible**: High-contrast outline `2px solid #F59E0B` with `2px` offset for full keyboard accessibility.
4. **Active / Pressed**: Scale down to `0.98` with darkened background.
5. **Loading**: Spinners with `aria-busy="true"`, text replaced or accompanied by localized status (e.g., "লোডিং...", "Loading...").
6. **Disabled**: Opacity `0.45`, cursor `not-allowed`, removed from keyboard tab sequence.
7. **Empty State**: Friendly illustration/icon, clear explanation, and primary call-to-action button (e.g., "কার্ট খালি! মেনু দেখুন").
8. **Error State**: Red accent border `#EF4444`, inline readable error message with `role="alert"`.
9. **Permission-Denied**: Informative shield badge, explanation of missing role (`Owner`, `Cashier`), and back navigation.

---

## 6. Iconography Rules

- **Library**: `lucide-react` used consistently across all packages.
- **Sizing Tokens**:
  - `icon-xs`: `14px` (Inline table status, micro meta)
  - `icon-sm`: `16px` (Button inline icons, input adornments)
  - `icon-md`: `20px` (Navbar items, standard action buttons)
  - `icon-lg`: `24px` (Card headers, modal titles)
  - `icon-xl`: `32px` (Empty state graphics, metric cards)
- **Stroke Width**: Uniform `2.0` (or `1.75` for large icons) to maintain visual rhythm.
