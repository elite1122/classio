# Classio Restaurant Management System — Permissions & RBAC Matrix

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Role-Based Access Control (RBAC), Endpoint Guards, and Managerial Elevation Rules

---

## 1. Role Definitions

In alignment with the Master Project Rules, the system implements 3 authoritative staff roles for Release 1.0, with an architectural blueprint for an optional 4th role:

1. **`Owner` (Administrator / General Manager)**:
   - Full operational, financial, administrative, and configuration authority.
   - Authorizes overrides exceeding limits, approves post-closing adjustments, accesses true P&L reports, and manages staff credentials.
2. **`Cashier` (Front-of-House POS Operator)**:
   - Enters POS orders, collects and verifies customer payments, grants discounts within configured limits, disburses refunds within limits, logs petty cash expenses, and finalizes daily drawer closing.
   - Prohibited from accessing company Net Profit, changing menu prices, or editing staff roles.
3. **`Kitchen` (Chef / Prep Cook / Kitchen Expeditor)**:
   - Views live confirmed orders on the Kitchen Display System (KDS), updates ticket preparation statuses, and logs daily kitchen output and leftovers.
   - Strictly isolated from all financial, customer account, and POS billing data.
4. **`[PROPOSED OPTIONAL] Inventory Manager` (Storekeeper / Bazar Clerk)**:
   - *Design Status*: Modularly defined in permissions matrix; **not enabled by default** in first release unless explicitly activated by Owner.
   - Authorized to enter Bazar bills, log supplier payments, and conduct physical stock counts, but restricted from user management, order billing, and profit/loss financials.

---

## 2. Granular Role-Permission Matrix

| Functional Resource & Action | `Owner` | `Cashier` | `Kitchen` | `[Optional] Inv. Mgr` |
| :--- | :---: | :---: | :---: | :---: |
| **Menu & Catalog** | | | | |
| View Menu Items & Categories | ✅ | ✅ | ✅ | ✅ |
| Create / Edit / Delete Menu Items & Prices | ✅ | ❌ | ❌ | ❌ |
| Toggle Dish Availability ("86 / Sold Out") | ✅ | ✅ | ✅ | ❌ |
| Configure Delivery Areas & Fixed Fees | ✅ | ❌ | ❌ | ❌ |
| **Ordering & POS Operations** | | | | |
| Create POS Dine-in, Takeaway, Delivery Order | ✅ | ✅ | ❌ | ❌ |
| Apply Cashier Discount (Within Limit $\le 5\%$) | ✅ | ✅ | ❌ | ❌ |
| Approve Discount Over Limit ($> 5\%$) | ✅ | ❌ *(Requires PIN)*| ❌ | ❌ |
| Process Refund (Within Limit $\le ৳300$) | ✅ | ✅ | ❌ | ❌ |
| Approve Refund Over Limit ($> ৳300$) | ✅ | ❌ *(Requires PIN)*| ❌ | ❌ |
| Verify Manual Payment (bKash, Nagad, Bank) | ✅ | ✅ | ❌ | ❌ |
| Cancel Order (Pre-fulfillment) | ✅ | ✅ | ❌ | ❌ |
| **Kitchen Queue (KDS)** | | | | |
| View Real-Time KDS Queue | ✅ | ❌ | ✅ | ❌ |
| Transition Ticket Status (Queue $\to$ Prep $\to$ Ready) | ✅ | ❌ | ✅ | ❌ |
| Log Daily Kitchen Output & Leftovers | ✅ | ❌ | ✅ | ❌ |
| Tag Items as "Matha Nosto" or "Ghumonto" | ✅ | ❌ | ✅ | ❌ |
| **Inventory & FIFO Batches** | | | | |
| View Ingredient Current Stock on Hand | ✅ | ✅ | ❌ | ✅ |
| Override Insufficient-Stock Warning | ✅ | ✅ *(Audit Logged)*| ❌ | ❌ |
| Log Ingredient Spoilage / Wastage | ✅ | ❌ | ❌ | ✅ |
| Record Physical Stock Count Discrepancy | ✅ | ❌ *(Draft only)* | ❌ | ✅ |
| Commit Stock Discrepancy Adjustment | ✅ | ❌ | ❌ | ❌ |
| Create / Edit Bill of Materials (Recipe BOM) | ✅ | ❌ | ❌ | ❌ |
| **Purchasing & Bazar** | | | | |
| Record Daily Bazar Purchase Bill | ✅ | ❌ | ❌ | ✅ |
| View Supplier Ledgers & Outstanding Dues | ✅ | ❌ | ❌ | ✅ |
| Record Supplier Cash / Bank Payment | ✅ | ❌ | ❌ | ✅ |
| **Cashbook & Daily Closing** | | | | |
| Enter Cash Operating Expense (Launch, etc.) | ✅ | ✅ | ❌ | ❌ |
| Finalize Daily Shift Drawer Closing | ✅ | ✅ | ❌ | ❌ |
| Create Post-Closing Linked Adjustment | ✅ | ❌ | ❌ | ❌ |
| **Reporting & Security Administration** | | | | |
| View Daily / Monthly Sales Breakdown | ✅ | ❌ | ❌ | ❌ |
| View True P&L (COGS, OPEX, Net Profit) | ✅ | ❌ | ❌ | ❌ |
| View Tamper-Evident Security Audit Logs | ✅ | ❌ | ❌ | ❌ |
| Create / Deactivate Staff User Accounts | ✅ | ❌ | ❌ | ❌ |
| Reset Staff Passwords | ✅ | ❌ | ❌ | ❌ |

---

## 3. Server-Side Enforcement Architecture

All permission checks execute on the Express backend via modular middleware:

```javascript
// Middleware Usage Example in Express Router:
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Only Owner can modify menu pricing
router.patch('/items/:id/price', authenticate, authorize(['Owner']), updatePriceController);

// Both Owner and Cashier can verify manual digital payments
router.patch('/orders/:id/verify-payment', authenticate, authorize(['Owner', 'Cashier']), verifyPaymentController);

// Only Kitchen and Owner can update cooking status
router.patch('/kitchen/orders/:id/status', authenticate, authorize(['Kitchen', 'Owner']), updateKdsStatusController);
```

### Elevation by PIN / Manager Credential
When a cashier attempts an operation exceeding their threshold (e.g., discount $> 5\%$ or refund $> ৳300$), the frontend triggers a Manager Elevation Modal. The backend validates the Owner's credential or elevation token, logs `AUDIT_ELEVATION_GRANTED`, and allows the transaction to complete under the Owner's explicit authority.
