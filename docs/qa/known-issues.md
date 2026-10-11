# Classio Restaurant Management System — Known Issues, Limitations & Deferred Items

**Document**: Phase 10 QA Audit — Known Issues  
**Date**: October 2026  

---

## 1. Summary of System Health
- **Critical Blockers**: **0**
- **Security Vulnerabilities**: **0**
- **Test Failures**: **0** (45 / 45 tests passing)
- **Production Build Errors**: **0**

All planned Phase 0 through Phase 9 requirements have been implemented and validated against the live database and frontend user journeys. The items below represent known architectural boundaries, explicit scope agreements, and hardware dependencies.

---

## 2. Approved Deferred Items & Architectural Boundaries

| Item ID | Category | Description | Status & Guidance |
| :--- | :--- | :--- | :--- |
| **DEF-01** | **Payment Gateways** | Direct automated bKash/Nagad/SSLCommerz API gateway webhooks are intentionally deferred per owner requirements. | **Operational Guidance**: Cashiers and Admins verify customer-submitted Transaction IDs manually via official bKash/Nagad merchant apps before marking orders Confirmed. |
| **DEF-02** | **Tax / VAT** | Government VAT / SD taxation calculation is excluded from Release 1.0. | **Operational Guidance**: All item prices displayed in the menu catalog and POS are inclusive of any applicable local retail charges. |
| **DEF-03** | **Multi-Branch Consolidation** | System is designed for a single physical restaurant location in Mirpur, Dhaka. | **Operational Guidance**: Database structures use single branch scope. Multi-location inventory transfers are not supported in Release 1.0. |
| **DEF-04** | **Opening Cash Drawer Float** | The default morning cash drawer float is pre-configured to ৳2,000 BDT. | **Operational Guidance**: Cashiers can adjust the opening float during shift closing if the manager provides a different opening cash balance. |
| **DEF-05** | **ESC/POS Hardware Integration** | Thermal paper auto-cut and RJ11 drawer kick signals rely on the browser's native print dialog (`window.print()`). | **Operational Guidance**: Tested with 80mm standard web thermal print stylesheet. Dedicated raw ESC/POS USB drivers can be configured via browser vendor print drivers. |
| **DEF-06** | **Long-term Capital Depreciation** | Equipment depreciation (fryers, commercial ovens, HVAC) is excluded from operating P&L. | **Operational Guidance**: Operating P&L strictly calculates Net Sales vs FIFO Raw Material COGS and petty cash vouchers. Exclusions are clearly disclosed on the P&L screen. |

---

## 3. Recommended Future Enhancements (Post-Handover)
1. **SMS Gateway Integration**: Optional SMS notifications via Greenweb or BulkSMS BD to notify customers when order is marked `Ready` or `Out for Delivery`.
2. **Kitchen Sound Chime**: Audio beep / buzzer using Web Audio API when a new ticket arrives in the KDS queue.
3. **Advanced Customer Loyalty Points**: Optional customer points accumulation for registered accounts on repeat orders.
