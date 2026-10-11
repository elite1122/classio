# Classio Restaurant Management System — Security Review & Threat Analysis

**Date**: October 2026  
**Auditor**: Senior Security & Product Engineer  
**Scope**: Server API, Authentication/Authorization, Database, Frontend SPA  

---

## 1. Security Architecture Summary

Classio Restaurant Management System enforces a defense-in-depth security model across authentication, session management, access control, financial transaction integrity, and database operations.

```
+-------------------------------------------------------------------------------+
|                             CLIENT APPLICATION                                |
|  • Sanitized inputs   • JWT in memory/local storage   • No secret leakage    |
+-------------------------------------------------------------------------------+
                                      │  HTTPS / TLS 1.3
                                      ▼
+-------------------------------------------------------------------------------+
|                            EXPRESS.JS GATEWAY                                 |
|  • Helmet (Strict Security Headers)   • Express Rate Limiter (Brute-force)   |
|  • CORS (Strict origin restriction)   • Body size limits (1MB cap)           |
+-------------------------------------------------------------------------------+
                                      │
                                      ▼
+-------------------------------------------------------------------------------+
|                         MIDDLEWARE & RBAC ENFORCEMENT                         |
|  • JWT Bearer Token Verification (`auth.js`)                                 |
|  • Role-Based Access Control (`rbac.js`): Owner | Cashier | Kitchen           |
|  • Idempotency Check (`idempotency.js`): Duplicate order protection           |
+-------------------------------------------------------------------------------+
                                      │
                                      ▼
+-------------------------------------------------------------------------------+
|                       BUSINESS LOGIC & DATA MUTATION                          |
|  • Server-side Price & Fee Recalculation (Zero client price trust)            |
|  • FIFO Inventory Batch Locking & Movement Auditing                          |
|  • Daily Closing Immutability Seal                                           |
|  • Audit Trail Logger (`audit_logs` collection)                               |
+-------------------------------------------------------------------------------+
                                      │  Encrypted TLS / SCRAM-SHA-256
                                      ▼
+-------------------------------------------------------------------------------+
|                           MONGODB ATLAS CLUSTER                               |
|  • Parameterized queries (Zero string interpolation = Injection-proof)       |
|  • Network IP Access List enforcement                                         |
+-------------------------------------------------------------------------------+
```

---

## 2. Threat Vector Assessment & Mitigations

### 2.1 Authentication & Credential Storage
- **Threat**: Brute-force attacks, credential stuffing, weak password storage.
- **Implementation**:
  - Passwords hashed using **bcrypt** with work factor cost.
  - JWT tokens signed with secure server secret (`JWT_SECRET`) and standard expiration (`JWT_EXPIRES_IN`).
  - Auth endpoint protected with dedicated rate limiter (`authLimiter`: max 10 requests per 15 minutes).
  - Unauthenticated requests rejected with HTTP 401 Unauthorized.
- **Verification**: Verified via `admin_pos.test.js` and `e2e_full_journey.test.js`.

### 2.2 Role-Based Access Control (RBAC) & Privilege Separation
- **Threat**: Horizontal/Vertical privilege escalation.
- **Implementation**:
  - Permissions matrix strictly enforced in route handlers:
    - `Owner`: Unrestricted access across orders, staff, settings, inventory, supplier payments, and Profit & Loss (`/api/reports/pnl`).
    - `Cashier`: Access to POS, order status, bazar bills, supplier ledger, expense vouchers, shift closing, and operational sales reports. **Blocked from P&L statement (403 Forbidden)**.
    - `Kitchen`: Access exclusively to Kitchen Order Queue and cooking status bump buttons. Blocked from POS order submission and financial records.
- **Verification**: Verified via `reports.test.js` and `e2e_full_journey.test.js`.

### 2.3 Insecure Direct Object References (IDOR) & Customer Privacy
- **Threat**: Attackers iterating sequential order IDs (e.g. `/order/1`, `/order/2`) to scrape customer names, phone numbers, and addresses.
- **Implementation**:
  - Public order tracking uses cryptographically unguessable **128-bit random UUID tokens** (`cls_ord_...` or random UUIDs).
  - Internal database ObjectIDs are never exposed in public tracking URLs.
- **Verification**: Verified via `orders.test.js` and `e2e_full_journey.test.js`.

### 2.4 Injection Attacks (NoSQL & SQL)
- **Threat**: Malicious query operators (`$gt`, `$ne`, `$where`) in JSON payloads.
- **Implementation**:
  - Official native MongoDB Node.js driver parameters are strictly bound.
  - Queries match specific object shapes (`{ orderToken: req.params.token }`), preventing operator injection.
  - Search queries sanitized before database execution.
- **Verification**: Malicious string injection `GET /api/orders/track/%27%20OR%201=1--` tested and returns structured 404 error.

### 2.5 Duplicate Submissions & Idempotency
- **Threat**: Network retries or rapid double-clicks causing duplicate orders or double payments.
- **Implementation**:
  - `Idempotency-Key` header cached on server.
  - Subsequent requests with the same key return the previously generated order document with status 200 without creating duplicate records or deducting stock twice.
- **Verification**: Verified via `orders.test.js`.

### 2.6 Financial Integrity & Tamper-Evident Closings
- **Threat**: Cashier altering past cash closing records after taking money out of drawer.
- **Implementation**:
  - Finalized daily closings stamped with `isImmutable: true`.
  - Closing record updates are permanently rejected on server; corrections require a distinct adjustment voucher.
  - Every financial mutation (discounts, manual payment verification, stock overrides, supplier disbursements, shift closing) logs a record in `audit_logs` with timestamp, actor username, role, and action payload.

### 2.7 Secret Hygiene
- **Threat**: Committing database credentials, JWT secrets, or API keys into git.
- **Implementation**:
  - Root `.gitignore` explicitly excludes `.env`, `*.log`, `node_modules`.
  - Git repository inspection confirms zero secrets committed to `origin/main`.
  - Server reads all secrets exclusively via `process.env`.
