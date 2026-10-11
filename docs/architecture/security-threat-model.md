# Classio Restaurant Management System — Security Threat Model & Defense

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Threat Vectors, OWASP Risk Mitigations, Concurrency Controls, and Audit Standards

---

## 1. Threat Landscape & Attack Vectors

In a connected restaurant environment handling public online customer orders, staff POS terminals, cash drawers, and supplier ledgers, the primary threats fall into five distinct categories:
1. **Client Price & Fee Manipulation**: Malicious customers modifying cart prices or delivery fees in browser requests.
2. **Unauthorized Order Snooping (IDOR / BOLA)**: Attackers scanning sequential order IDs to inspect other customers' addresses and phone numbers.
3. **Financial Tampering & Internal Fraud**: Staff altering historical closing cash numbers, forging discounts, or falsifying supplier payouts.
4. **Race Conditions & Double Mutations**: Duplicate network submissions causing double orders, duplicate stock deductions, or erroneous ledger entries.
5. **Brute Force & Credential Harvesting**: Automated credential attacks against the `/api/auth/login` endpoint.

---

## 2. Threat Mitigation Matrix

| Threat Vector | Severity | Attack Scenario | Defense & Architectural Enforcement |
| :--- | :---: | :--- | :--- |
| **Price Tampering** | **CRITICAL** | Attacker tampers with request payload: `{"totalAmount": 10}`. | **Zero Trust Client**: Server calculates all subtotals, item prices, and delivery fees directly from authoritative database documents. Client totals are strictly ignored. |
| **IDOR / Order Snooping** | **HIGH** | Attacker iterates `/api/orders/1001`, `/api/orders/1002`. | **Non-Sequential UUIDs**: Customer order tracking requires a cryptographically unguessable 128-bit UUID token (`/order/:orderToken`). Sequential integer IDs are never exposed. |
| **NoSQL Injection** | **HIGH** | Attacker submits MongoDB query operators: `{"username": {"$gt": ""}}`. | **Type Sanitization & Schema Validation**: Express validator strictly validates that incoming fields are primitive strings/numbers. Object values are stripped. |
| **Credential Attacks** | **HIGH** | Bot attempts dictionary attacks on cashier credentials. | **Rate Limiting & Bcrypt**: Express rate limiter caps login attempts to 5 per IP per 15 minutes. Passwords hashed using `bcrypt` with cost factor 12. |
| **Double Deductions** | **HIGH** | Cashier double-taps "Confirm" or network retransmits request. | **Idempotency Keys & State Locks**: Backend enforces unique `idempotencyKey` checks and atomic `orderStatus` checks preventing repeated transitions. |
| **Closing Tampering** | **CRITICAL** | Cashier edits yesterday's cash closing to conceal drawer shortage. | **Document Immutability**: Finalized closing documents are locked. Any update requires a separate `closing_adjustments` document authorized by Owner. |
| **Secret Leakage** | **CRITICAL** | MongoDB Atlas credentials committed to Git or bundled into client. | **Build Isolation & .gitignore**: MongoDB connection string exists exclusively on backend environment variables. Frontend bundle contains zero database secrets. |

---

## 3. Transaction Boundaries & Concurrency Controls

Classio utilizes MongoDB multi-document transactions (`client.startSession()`) for operations that span multiple collections:

```javascript
// Native Driver Atomic Transaction Boundary Example:
async function confirmOrderAndDeductStock(orderId, actorId) {
  const session = client.startSession();
  try {
    session.startTransaction();

    // 1. Atomically lock order state
    const order = await db.collection('orders').findOneAndUpdate(
      { _id: new ObjectId(orderId), orderStatus: 'Placed' },
      { $set: { orderStatus: 'Confirmed', stockDeductionStatus: 'DEDUCTED', updatedAt: new Date() } },
      { session, returnDocument: 'after' }
    );
    if (!order) throw new Error('Order already confirmed or not found');

    // 2. Deplete FIFO ingredient batches
    for (const item of order.items) {
      await depleteRecipeIngredients(item, session);
    }

    // 3. Insert immutable stock movement records
    await db.collection('stock_movements').insertMany(movements, { session });

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}
```

---

## 4. Tamper-Evident Audit Logging Protocol

The `audit_logs` collection permanently stores records for every sensitive operational event. Records are **insert-only**; application services have no permission to update or delete audit logs.

### Monitored Event Codes:
1. `AUTH_LOGIN_SUCCESS` / `AUTH_LOGIN_FAILED`
2. `DISCOUNT_OVERRIDE_APPLIED`
3. `REFUND_OVER_LIMIT_APPROVED`
4. `PAYMENT_MANUAL_VERIFIED`
5. `INVENTORY_STOCK_OVERRIDE`
6. `SUPPLIER_PAYMENT_DISBURSED`
7. `DAILY_CLOSING_FINALIZED`
8. `CLOSING_ADJUSTMENT_COMMITTED`
9. `STAFF_ROLE_MODIFIED`
