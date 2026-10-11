# Classio Restaurant Management System

An integrated, closed-loop restaurant management system designed for a single physical restaurant branch in Bangladesh.

## System Capabilities
- **Customer Ordering Web App**: Bilingual (Bengali & English), mobile-first menu browsing, frictionless guest checkout, fixed delivery area fee snapshotting, manual payment verification (bKash, Nagad, Card, Cash).
- **Point of Sale (POS)**: Rapid touch interface for Dine-in (Table #), Takeaway, and Delivery orders, cashier discount limits, and thermal receipt printing.
- **Kitchen Display System (KDS)**: Glanceable order queue with elapsed time indicators and single-touch order progression.
- **Recipe-Based Inventory**: Automated FIFO stock deduction at order confirmation, purchase batch costing, leftovers & kitchen output tracking.
- **Bazar & Purchasing**: Daily market purchasing (Bazar) records, supplier ledger with running balances, and cashbook integration.
- **Cashier Daily Closing**: End-of-day immutable cash closing with expected cash calculation, actual counted cash, and variance logging.
- **Reports & Analytics**: Daily, monthly, and yearly financial reporting distinguishing Sales Revenue, Drawer Cash, and Accrual Gross Profit.

## Project Structure
- `docs/requirements/` — Product requirements, business rules, acceptance criteria, and source document analysis.
- `docs/research/` — Competitor research, product strategy, MVP priorities, and customer/staff journey maps.
- `assets/` — Brand assets, logos, and iconography.

## Technology Stack
- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB Atlas with the official native MongoDB Node.js driver (No Mongoose).
