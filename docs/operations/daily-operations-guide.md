# Classio Restaurant — Daily Operations Guide (দৈনিক রেস্তোরাঁ পরিচালনা নির্দেশিকা)

**Branch**: Mirpur, Dhaka  
**Staff Roles Involved**: Owner / Branch Manager, Cashier, Kitchen In-Charge  

---

## 1. Morning Opening Checklist (সকাল ১০:৩০ - ১১:০০)

1. **Cash Drawer Float Verification**:
   - Cashier inspects the physical cash drawer.
   - Confirm opening float (default: ৳2,000 in paper notes and small coins).
   - If starting float differs, note down the actual opening balance for evening shift entry.
2. **Terminal Startup**:
   - Turn on POS counter tablet/PC and open browser to `/pos`.
   - Log in using staff credentials (`cashier` / password).
   - Verify network health indicator shows green.
3. **Kitchen Screen (KDS) Startup**:
   - Turn on Kitchen display monitor and open `/kitchen`.
   - Verify audio alerts and screen full-screen mode are active.
4. **Bazar / Raw Ingredients Verification**:
   - Kitchen checks stock of buns, boneless chicken, cheese slices, eggs, cooking oil.
   - If market supplies are arriving, enter inward Bazar bills before lunch rush (see `inventory-and-purchasing-guide.md`).

---

## 2. Lunch & Afternoon Rush (সকাল ১১:০০ - বিকাল ৫:০০)

### Taking Dine-in Orders (ডাইন-ইন)
1. Cashier selects **Dine-in (ডাইন-ইন)** tab on `/pos`.
2. Select table number (e.g., `T-01` to `T-12`).
3. Click menu items to add to cart; adjust quantities.
4. Select payment method:
   - **Cash**: Enter received amount; review system change return.
   - **Card / bKash / Nagad**: Enter transaction reference or swipe card.
5. Click **Confirm Order & Print Receipt**.
6. System instantly dispatches ticket to Kitchen Display with order reference and table number.

### Taking Takeaway / Online Orders (পার্সেল ও অনলাইন)
1. For phone or walk-in takeaway, select **Takeaway (পার্সেল)**, enter customer name, and confirm.
2. For website online delivery orders:
   - Orders appear in `/admin` with `Verification Pending` status.
   - Cashier checks restaurant bKash/Nagad merchant app for the submitted TrxID.
   - Click **Verify Payment** to confirm order and route ticket to Kitchen.

---

## 3. Evening Dinner Peak (সন্ধ্যা ৬:০০ - রাত ১০:৩০)

1. **Kitchen Order Bumping**:
   - When chef starts cooking, click **Start Preparing**.
   - When dishes are plated and ready for pickup/waiter, click **Mark Ready**.
2. **Urgency Monitoring**:
   - Yellow badge = Warning (> 15 minutes elapsed).
   - Red pulsing badge = Critical (> 30 minutes elapsed). Prioritize critical tickets immediately.
3. **Emergency Petty Cash Expenses**:
   - If emergency expenses occur (extra cylinder gas, tea, tissue), Cashier goes to `/pos/closing` and records a cash expense voucher immediately.

---

## 4. Night Closing Shift (রাত ১০:৩০ - ১১:০০)

1. Ensure all open kitchen orders are marked **Ready** or **Delivered**.
2. Perform physical cash counting of all notes and coins in drawer.
3. Complete and finalize the immutable shift closing on `/pos/closing` (see `cashier-closing-guide.md`).
4. Log out of staff terminals and shut down displays.
