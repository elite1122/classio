# Classio Restaurant Management System — REST API Contracts & Endpoint Catalogue

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Complete HTTP API Specifications, Request/Response Schemas, Validation, and Status Codes

---

## 1. Global API Standards & Conventions

### 1.1 Response Envelopes
All API responses follow a uniform JSON structure:

```json
// Standard Success Response:
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Standard Error Response:
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED | UNAUTHORIZED | INSUFFICIENT_STOCK | CONFLICT",
    "message": "Human-readable error description",
    "details": [ ... ]
  }
}
```

### 1.2 Authentication & Headers
- Protected routes require the HTTP Authorization header: `Authorization: Bearer <JWT_TOKEN>`.
- Mutation endpoints (`POST /api/orders`, `POST /api/pos/orders`, `POST /api/bazar/bills`, `POST /api/cashbook/closing/finalize`) support an optional `Idempotency-Key: <UUID>` header to prevent duplicate execution on network retry.

---

## 2. Authentication & Staff Management (`/api/auth`, `/api/staff`)

### `POST /api/auth/login`
- **Auth**: Public
- **Rate Limit**: Max 5 attempts per IP per 15 minutes
- **Request Body**:
  ```json
  {
    "username": "cashier_rafiq",
    "password": "SecurePassword123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI...",
      "user": {
        "id": "6708b1a2f4e8c12345678901",
        "username": "cashier_rafiq",
        "fullName": "Rafiqul Islam",
        "role": "Cashier"
      }
    }
  }
  ```
- **Error Codes**: `400 Bad Request`, `401 Unauthorized` (Invalid credentials), `429 Too Many Requests`.

### `GET /api/auth/me`
- **Auth**: Required (`Owner`, `Cashier`, `Kitchen`)
- **Success Response (200 OK)**: Returns active authenticated user profile and permissions.

### `GET /api/staff` | `POST /api/staff`
- **Auth**: Required (`Owner` only)
- **Purpose**: Manage staff accounts, assign roles (`Owner`, `Cashier`, `Kitchen`), and toggle active status.

---

## 3. Menu & Delivery Configuration (`/api/menu`, `/api/delivery-zones`)

### `GET /api/menu/items`
- **Auth**: Public
- **Query Params**: `category`, `availableOnly=true`
- **Success Response (200 OK)**: Array of dish items with price, availability, Bengali/English titles, and badges (`Matha Nosto`).

### `POST /api/menu/items` | `PATCH /api/menu/items/:id`
- **Auth**: Required (`Owner` only)
- **Payload**: Title (BN/EN), description, categoryId, basePrice, isAvailable, mathaNostoBadge, recipeBOMId.

### `GET /api/delivery-zones`
- **Auth**: Public
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      { "id": "zone_1", "name": "Mirpur-10", "fee": 50, "isActive": true },
      { "id": "zone_2", "name": "Pallabi / Mirpur-12", "fee": 60, "isActive": true },
      { "id": "zone_3", "name": "Mirpur-1 / Sony", "fee": 70, "isActive": true }
    ]
  }
  ```

---

## 4. Customer Ordering & Tracking (`/api/orders`)

### `POST /api/orders`
- **Auth**: Public (Guest or Authenticated Customer)
- **Headers**: `Idempotency-Key` (UUID)
- **Request Body**:
  ```json
  {
    "fulfillmentType": "Delivery", // "Delivery" | "Takeaway"
    "deliveryZoneId": "zone_1",    // Required if Delivery
    "customer": {
      "name": "Tanvir Ahmed",
      "phone": "01712345678",
      "address": "House 12, Road 4, Block B, Mirpur-10"
    },
    "items": [
      { "itemId": "item_thai_soup", "quantity": 1, "notes": "Extra spicy" },
      { "itemId": "item_burger", "quantity": 2, "notes": "No mayo" }
    ],
    "paymentMethod": "bKash",      // "Cash" | "bKash" | "Nagad" | "Card" | "Bank"
    "trxId": "8A72B9XQ1"           // Required for bKash/Nagad/Bank
  }
  ```
- **Server Validation & Processing**:
  1. Recalculates all item subtotals using current menu prices from the database.
  2. Queries `deliveryZoneId` to snapshot the official fixed delivery fee.
  3. Verifies that items are currently marked `isAvailable: true`.
  4. Generates an unguessable 128-bit `orderToken`.
  5. Sets initial `orderStatus: "Placed"` and `paymentStatus: "Verification Pending"`.
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "orderId": "6708b1a2f4e8c12345678910",
      "orderReference": "#CLS-89214",
      "orderToken": "c8f9a2e1-4b7d-4192-9a3d-9d4e5f6a7b8c",
      "subtotal": 780,
      "deliveryFee": 50,
      "totalAmount": 830,
      "orderStatus": "Placed",
      "paymentStatus": "Verification Pending"
    }
  }
  ```
- **Error Codes**: `400 Bad Request`, `409 Conflict` (Item sold out), `422 Unprocessable` (Invalid zone or phone).

### `GET /api/orders/track/:orderToken`
- **Auth**: Public (Protected by hard-to-guess `orderToken`)
- **Success Response (200 OK)**: Real-time order status, items snapshot, payment status, and estimated fulfillment time.

---

## 5. POS Counter Operations (`/api/pos`)

### `POST /api/pos/orders`
- **Auth**: Required (`Cashier`, `Owner`)
- **Request Body**:
  ```json
  {
    "orderType": "Dine-In",       // "Dine-In" | "Takeaway" | "Delivery"
    "tableNumber": "4",           // Required if Dine-In
    "items": [
      { "itemId": "item_burger", "quantity": 2, "notes": "" },
      { "itemId": "item_coke", "quantity": 2, "notes": "" }
    ],
    "discountAmount": 30,         // Optional
    "discountReason": "Bill round-off",
    "overrideInsufficientStock": false,
    "payment": {
      "method": "Cash",
      "amountReceived": 1000,
      "status": "Paid"
    }
  }
  ```
- **Server Logic**:
  - Validates discount against cashier limit; rejects if exceeding limit without manager elevation token.
  - Automatically transitions `orderStatus` to `"Confirmed"` $\to$ **Deducts FIFO ingredient batches immediately**.
  - If stock insufficient and `overrideInsufficientStock: false`: Returns `409 INSUFFICIENT_STOCK` with itemized shortfall details.
  - If override is true: Verifies permission, records `AUDIT_STOCK_OVERRIDE`, and confirms order.
- **Success Response (201 Created)**: Order document with thermal receipt print payload.

### `PATCH /api/pos/orders/:id/verify-payment`
- **Auth**: Required (`Cashier`, `Owner`)
- **Request Body**: `{ "verified": true, "method": "bKash", "trxId": "8A72B9XQ1" }`
- **Server Logic**:
  - Updates `paymentStatus` to `"Paid"`.
  - Advances `orderStatus` to `"Confirmed"` $\to$ Triggers FIFO stock deduction and kitchen queue arrival.
  - Creates an audit record (`PAYMENT_MANUAL_VERIFIED`).

### `POST /api/pos/orders/:id/refund`
- **Auth**: Required (`Cashier`, `Owner`)
- **Request Body**: `{ "refundAmount": 280, "refundMethod": "Cash", "reason": "Customer cancelled item" }`
- **Server Logic**:
  - Validates amount against cashier refund limit (amounts > limit require Owner auth).
  - Updates payment status to `"Refunded"` (or `"Partially Refunded"`).
  - Creates a cash outflow record in today's Cashbook (if refunded in Cash).
  - Prompts that ingredients are NOT automatically restored to stock.

---

## 6. Kitchen Display System (`/api/kitchen`)

### `GET /api/kitchen/queue`
- **Auth**: Required (`Kitchen`, `Owner`)
- **Success Response (200 OK)**:
  Returns all active confirmed orders with `orderStatus IN ["Confirmed", "In Preparation"]`, sorted by `createdAt ASC` (oldest orders first).

### `PATCH /api/kitchen/orders/:id/status`
- **Auth**: Required (`Kitchen`, `Owner`)
- **Request Body**: `{ "status": "In Preparation" | "Ready" }`
- **Server Logic**: Validates state machine transition; prevents backward transitions.

### `POST /api/kitchen/output-leftovers`
- **Auth**: Required (`Kitchen`, `Owner`)
- **Request Body**:
  ```json
  {
    "date": "2026-10-11",
    "entries": [
      { "item": "Thai Soup", "quantity": 4, "notes": "Refrigerated pot 1" },
      { "item": "Chicken Fry", "quantity": 6, "notes": "Prepped marinated" }
    ],
    "hallOfFame": {
      "mathaNosto": ["Thai Soup", "Classio Burger"],
      "ghumonto": ["Chicken Chow Mein"]
    }
  }
  ```

---

## 7. Recipe Inventory & FIFO Batches (`/api/inventory`)

### `GET /api/inventory/stock`
- **Auth**: Required (`Owner`, `Cashier`)
- **Success Response (200 OK)**: Returns list of ingredients, current quantity on hand, unit (kg, g, pcs, ml), reorder threshold, and active FIFO batch count.

### `POST /api/inventory/wastage`
- **Auth**: Required (`Owner`, `Cashier`)
- **Request Body**:
  ```json
  {
    "ingredientId": "ing_chicken",
    "quantity": 2.5,
    "unit": "kg",
    "reason": "Expired / Spoiled during power cut",
    "reportedBy": "chef_tareq"
  }
  ```
- **Server Logic**: Depletes the oldest active FIFO purchase batch and logs the write-off to the inventory movement ledger.

---

## 8. Purchasing & Bazar Ledger (`/api/bazar`)

### `POST /api/bazar/bills`
- **Auth**: Required (`Owner`)
- **Request Body**:
  ```json
  {
    "date": "2026-10-11",
    "vendorName": "Mirpur Market",
    "items": [
      { "ingredientId": "ing_chicken", "name": "Chicken", "quantity": 25, "unit": "kg", "unitPrice": 220 },
      { "ingredientId": "ing_bun", "name": "Bread Bun", "quantity": 60, "unit": "pcs", "unitPrice": 15 }
    ],
    "immediatePaidAmount": 6000,
    "paymentMethod": "Cash Drawer",
    "memoNumber": "Memo #482"
  }
  ```
- **Server Transaction (Atomic Session)**:
  1. Computes total bill: $\sum (\text{quantity} \times \text{unitPrice})$.
  2. Creates new active FIFO batches in `inventory_batches` collection.
  3. Updates supplier ledger in `supplier_ledgers` (adds bill, records payment, updates remaining due).
  4. If `immediatePaidAmount > 0`: Inserts cash outflow into `cashbook_entries`.
- **Success Response (201 Created)**: Returns saved purchase bill with updated supplier running balance.

---

## 9. Cashbook & Daily Closing (`/api/cashbook`)

### `GET /api/cashbook/closing/preview`
- **Auth**: Required (`Cashier`, `Owner`)
- **Success Response (200 OK)**:
  Returns real-time computed expected cash figures for current business date:
  `openingCash`, `cashSales`, `cashReceipts`, `cashExpenses`, `cashSupplierPayments`, `cashRefunds`, and `expectedClosingCash`.

### `POST /api/cashbook/closing/finalize`
- **Auth**: Required (`Cashier`, `Owner`)
- **Headers**: `Idempotency-Key` (UUID)
- **Request Body**:
  ```json
  {
    "countedCash": 30450,
    "varianceReason": "Coin rounding difference during evening rush"
  }
  ```
- **Server Logic**:
  - Re-evaluates expected cash under an atomic lock to prevent race conditions from concurrent orders.
  - Computes `variance = countedCash - expectedCash`.
  - Mandates non-empty `varianceReason` if variance is non-zero.
  - Sets `isFinalized: true` and marks shift closing record as **IMMUTABLE**.
- **Success Response (201 Created)**: Closing confirmation record.

### `POST /api/cashbook/closing/:id/adjustments`
- **Auth**: Required (`Owner` only)
- **Request Body**:
  ```json
  {
    "adjustmentAmount": 50,
    "adjustmentType": "Add Expense Memo Discovered",
    "reason": "Missing launch receipt found next morning"
  }
  ```
- **Server Logic**: Leaves original closing document intact; inserts a linked adjustment record in `closing_adjustments`.

---

## 10. Financial Reporting (`/api/reports`)

### `GET /api/reports/profit-loss`
- **Auth**: Required (`Owner` only)
- **Query Params**: `startDate`, `endDate`, `channel`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "grossSales": 485000,
      "discounts": 12000,
      "refunds": 500,
      "netSales": 472500,
      "cogs": 212625,
      "grossProfit": 259875,
      "operatingExpenses": {
        "staffMeals": 18500,
        "rent": 55000,
        "utilities": 22000,
        "supplies": 14200,
        "totalOpex": 109700
      },
      "inventoryWastage": 4500,
      "netProfit": 145675
    }
  }
  ```
