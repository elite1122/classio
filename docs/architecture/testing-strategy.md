# Classio Restaurant Management System — Testing Strategy & Quality Assurance

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Automated Test Suites, Test Fixtures, Financial Reconciliation Checks, and CI Gates

---

## 1. Testing Pyramid & Quality Objectives

To ensure financial accuracy, inventory integrity, and operational uptime, Classio employs a three-tier automated testing strategy:

```
        ▲
       / \         End-to-End (E2E) Browser Tests
      /   \        (Critical journeys: Order -> KDS -> Closing)
     /─────\
    /       \      Integration & API Tests (Supertest)
   /         \     (State machines, RBAC, Transactions, DB Writes)
  /───────────\
 /             \   Unit Tests (Vitest / Node Test Runner)
/               \  (FIFO math, Closing formulas, Cart snapshots, Validators)
─────────────────
```

---

## 2. Test Suites by Domain

### 2.1 Unit Test Suite
Fast, isolated in-memory tests verifying business algorithms without database dependencies:
1. **FIFO Batch Depletion Algorithm**:
   - Single batch exact consumption.
   - Multi-batch depletion cascade across 2+ historical batches.
   - Partial batch remaining quantity calculation.
   - Batch status transition to `DEPLETED`.
2. **Daily Cash Closing Formula**:
   - $\text{Expected} = \text{Open} + \text{Sales} + \text{Receipts} - \text{Expenses} - \text{SupplierPaid} - \text{Refunds}$.
   - Exact zero-variance match.
   - Shortage negative variance calculation.
   - Surplus positive variance calculation.
3. **Cart & Delivery Fee Calculator**:
   - Base subtotal calculation.
   - Delivery zone fee snapshotting.
   - Percentage discount vs. fixed discount calculation.
   - Zero delivery fee enforcement for Takeaway orders.
4. **Supplier Running Balance Engine**:
   - Incurring new bazar bills.
   - Disbursing partial supplier payments.
   - Running balance mathematical accuracy.

### 2.2 Integration Test Suite (Express + MongoDB Memory/Replica)
Tests verifying database writes, transactions, and role middleware:
1. **Order Confirmation & Transactional Stock Deduction**:
   - Verifies that confirming an order deducts ingredients exactly once.
   - Verifies that retrying the request with the same `idempotencyKey` returns the existing confirmation without deducting stock again.
2. **Manual Payment Verification Flow**:
   - Cashier verifies valid bKash `trxId` $\to$ transitions `paymentStatus` to `Paid` $\to$ records `PAYMENT_MANUAL_VERIFIED` in `audit_logs`.
3. **Bazar Bill Ingestion & Batch Generation**:
   - Submitting a multi-item Bazar bill creates `inventory_batches`, updates `supplier_ledgers`, and inserts cash outflows into `cashbook_entries`.
4. **Daily Closing Immutability**:
   - Attempts to edit a finalized closing via `PUT /api/cashbook/closing/:id` return `403 Forbidden` / `405 Method Not Allowed`.
   - Creating a linked adjustment updates ledger totals without mutating the original closing document.

### 2.3 Security & Role Boundary Tests
1. **Role Access Gates**:
   - Kitchen staff account accessing `/api/admin/reports` receives `403 Forbidden`.
   - Cashier account attempting to reset staff passwords receives `403 Forbidden`.
   - Unauthenticated requests to protected routes receive `401 Unauthorized`.
2. **Rate Limiting**:
   - 6th consecutive failed login attempt from same IP receives `429 Too Many Requests`.
3. **Input Sanitization**:
   - Injected MongoDB query operators in request body stripped or rejected with `400 Bad Request`.

---

## 3. Test Fixtures & Data Integrity

In strict accordance with the Master Project Rules:
- **Zero Fabricated Production Data**: Real business financials, authentic supplier credentials, or fabricated menu data are never seeded as production data.
- **Development Test Fixtures**: Clearly labeled development test fixtures (e.g., `FIXTURE_MIRPUR_MARKET_01`, `FIXTURE_BURGER_RECIPE_01`) are used exclusively in isolated test runner environments.
- **Database Cleanup**: All integration test suites run against an ephemeral test database and tear down all test collections upon completion.

---

## 4. Verification & Reporting Protocol

During implementation phases (Phases 4 through 10):
- Tests must be executed using verified npm scripts (`npm test`, `npm run test:unit`, `npm run test:integration`).
- Test results must report **exact commands run, pass/fail counts, and execution timestamps**.
- No feature is declared complete if critical acceptance criteria or tests fail.
