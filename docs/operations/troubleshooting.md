# Classio Restaurant — Operational Troubleshooting Guide (সমস্যা সমাধান গাইড)

**Target Audience**: Store Cashiers, Kitchen Staff, System Administrators  

---

## 1. Network & Connectivity Issues

### Symptom: Red "Network Error" banner or "Unable to connect to server"
- **Cause**: Loss of restaurant internet connection or backend API process stopped.
- **Resolution**:
  1. Check restaurant Wi-Fi router / fiber connection.
  2. Verify backend status by visiting `/api/health` in browser.
  3. If status shows `DISCONNECTED`, verify MongoDB Atlas cluster is online.
  4. If using PM2 on a VPS, restart service via:
     ```bash
     pm2 restart classio-api
     ```

---

## 2. Authentication & Login Issues

### Symptom: "Session expired" or "Unauthorized access"
- **Cause**: JWT token has expired (default: 7 days) or invalid credentials.
- **Resolution**:
  1. Return to `/login` and re-enter username and password.
  2. If cashier forgotten password: Owner can log in and reset the staff password in database users collection or run `node src/scripts/seed.js` to re-seed default accounts.

### Symptom: Cashier receives "403 Forbidden" when opening P&L Report
- **Cause**: Expected security behavior. The Profit & Loss statement is strictly restricted to the `Owner` role.
- **Resolution**: Owner must log in to view P&L and gross margin metrics.

---

## 3. Order & Stock Warnings

### Symptom: "Insufficient stock for ingredient" warning on order placement
- **Cause**: The current stock on hand for one or more ingredients in the recipe is below the required order quantity.
- **Resolution**:
  1. If raw materials have physically arrived from the market, record a new Bazar Bill on `/admin/bazar` to inward the stock into active FIFO batches.
  2. Authorized staff may override the stock warning if goods are physically present in the kitchen.

---

## 4. Printer & Receipt Printing

### Symptom: Thermal printer prints unaligned or cut-off text
- **Cause**: Incorrect paper width or print margins in browser print dialog.
- **Resolution**:
  1. In the browser print dialog, select **Paper Size: 80mm** (or 3-inch roll).
  2. Set **Margins: None** or **Minimum**.
  3. Ensure **Background Graphics** is checked.
