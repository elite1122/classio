# Classio Restaurant Management System — Database Design & MongoDB Schema

**Status:** Phase 3 Deliverable  
**Date:** October 2026  
**Scope:** Native MongoDB Collections, Document Schemas, Indexes, and Integrity Constraints (No Mongoose)

---

## 1. Architectural Database Directives

In accordance with mandatory constraints:
- **Database Engine**: MongoDB Atlas (v6.0+ / v7.0+ Replica Set).
- **Driver**: Official native MongoDB Node.js driver (`mongodb`). **No Mongoose**.
- **Transactions**: Multi-document transactions (`session = client.startSession(); session.startTransaction()`) are utilized for atomic financial mutations (Order Confirmation + FIFO Deduction, Bazar Bill + Batch Creation, Daily Closing Finalization).
- **Timestamps**: All dates stored as UTC BSON Dates (`new Date()`).
- **Monetary Precision**: All currency amounts stored as either integers (in poisha / cents) or rounded 2-decimal floats (`820.00`), never arbitrary floats.

---

## 2. Collections Overview

```
                                [ MongoDB Database: classio_db ]
                                                │
       ┌────────────────────────┬───────────────┴───────────────┬────────────────────────┐
       ▼                        ▼                               ▼                        ▼
[ Core Catalog ]         [ Order Engine ]             [ FIFO Inventory ]       [ Accounting & Bazar ]
  - menu_categories        - orders (Snapshots)         - ingredients            - bazar_bills
  - menu_items             - order_payments             - recipes (BOM versions)- suppliers
  - delivery_zones                                      - inventory_batches (FIFO- supplier_transactions
  - users (Staff RBAC)                                  - stock_movements (Ledger- cashbook_entries
                                                        - kitchen_outputs        - daily_closings (Immutable)
                                                                                 - closing_adjustments
                                                                                 - audit_logs (Tamper-evident)
```

---

## 3. Detailed Collection Schemas & Example Documents

### 3.1 `users` (Staff Accounts & Roles)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678901" },
  "username": "cashier_rafiq",
  "passwordHash": "$2b$12$e8x...h9", // bcrypt hash
  "fullName": "Rafiqul Islam",
  "phone": "01811223344",
  "role": "Cashier", // "Owner" | "Cashier" | "Kitchen"
  "isActive": true,
  "createdAt": "2026-10-11T08:00:00Z",
  "updatedAt": "2026-10-11T08:00:00Z"
}
```
- **Indexes**:
  - `{ "username": 1 }` (UNIQUE)
  - `{ "role": 1, "isActive": 1 }`

---

### 3.2 `menu_items` (Dishes & Catalog)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678902" },
  "itemCode": "CLS-THAI-01",
  "name": {
    "en": "Thai Soup",
    "bn": "থাই স্যুপ"
  },
  "description": {
    "en": "Rich culinary chicken and prawn soup with aromatic galangal",
    "bn": "প্রন ও চিকেনের স্পেশাল অ্যারোমাটিক থাই স্যুপ"
  },
  "categoryId": { "$oid": "6708b1a2f4e8c12345678903" },
  "basePrice": 220.00,
  "imageUrl": "/assets/dishes/thai-soup.jpg",
  "isAvailable": true,
  "mathaNostoBadge": true, // Runaway best-seller flag from source docs
  "recipeId": { "$oid": "6708b1a2f4e8c12345678904" },
  "createdAt": "2026-10-11T08:00:00Z",
  "updatedAt": "2026-10-11T08:00:00Z"
}
```
- **Indexes**:
  - `{ "itemCode": 1 }` (UNIQUE)
  - `{ "categoryId": 1, "isAvailable": 1 }`

---

### 3.3 `delivery_zones` (Configured Delivery Areas & Fees)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678905" },
  "zoneCode": "MIRPUR-10",
  "name": {
    "en": "Mirpur-10",
    "bn": "মিরপুর-১০"
  },
  "deliveryFee": 50.00,
  "estimatedTimeMin": 35,
  "isActive": true,
  "createdAt": "2026-10-11T08:00:00Z"
}
```
- **Indexes**: `{ "zoneCode": 1 }` (UNIQUE), `{ "isActive": 1 }`

---

### 3.4 `orders` (Order Documents with Immutable Snapshots)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678910" },
  "orderReference": "#CLS-89214",
  "orderToken": "c8f9a2e1-4b7d-4192-9a3d-9d4e5f6a7b8c", // 128-bit unguessable public tracking token
  "channel": "Online", // "Online" | "POS"
  "fulfillmentType": "Delivery", // "Dine-In" | "Takeaway" | "Delivery"
  "tableNumber": null,
  "deliveryZone": {
    "zoneId": { "$oid": "6708b1a2f4e8c12345678905" },
    "zoneName": "Mirpur-10",
    "deliveryFeeSnapshot": 50.00
  },
  "customer": {
    "name": "Tanvir Ahmed",
    "phone": "01712345678",
    "address": "House 12, Road 4, Block B, Mirpur-10"
  },
  "items": [
    {
      "itemId": { "$oid": "6708b1a2f4e8c12345678902" },
      "nameSnapshot": { "en": "Thai Soup", "bn": "থাই স্যুপ" },
      "unitPriceSnapshot": 220.00,
      "quantity": 1,
      "subtotal": 220.00,
      "notes": "Extra spicy",
      "recipeIdSnapshot": { "$oid": "6708b1a2f4e8c12345678904" }
    },
    {
      "itemId": { "$oid": "6708b1a2f4e8c12345678906" },
      "nameSnapshot": { "en": "Classio Burger", "bn": "ক্লাসিও বার্গার" },
      "unitPriceSnapshot": 280.00,
      "quantity": 2,
      "subtotal": 560.00,
      "notes": "No mayo",
      "recipeIdSnapshot": { "$oid": "6708b1a2f4e8c12345678907" }
    }
  ],
  "subtotal": 780.00,
  "deliveryFee": 50.00,
  "discountAmount": 0.00,
  "totalAmount": 830.00,
  "orderStatus": "Confirmed", // "Placed" | "Confirmed" | "In Preparation" | "Ready" | "Fulfilled" | "Cancelled"
  "paymentStatus": "Paid",    // "Unpaid" | "Verification Pending" | "Paid" | "Refunded"
  "paymentMethod": "bKash",   // "Cash" | "bKash" | "Nagad" | "Card" | "Bank"
  "paymentDetails": {
    "trxId": "8A72B9XQ1",
    "verifiedBy": { "$oid": "6708b1a2f4e8c12345678901" },
    "verifiedAt": "2026-10-11T12:05:00Z"
  },
  "stockDeductionStatus": "DEDUCTED", // "PENDING" | "DEDUCTED" | "OVERRIDDEN" | "NOT_APPLICABLE"
  "idempotencyKey": "a9e14c81-8b21-4d10-82d1-9d8a7b6c5e4f",
  "createdAt": "2026-10-11T12:00:00Z",
  "updatedAt": "2026-10-11T12:05:00Z"
}
```
- **Indexes**:
  - `{ "orderToken": 1 }` (UNIQUE)
  - `{ "orderReference": 1 }` (UNIQUE)
  - `{ "idempotencyKey": 1 }` (UNIQUE, sparse)
  - `{ "orderStatus": 1, "createdAt": 1 }` (Fast KDS queue filtering)
  - `{ "paymentStatus": 1, "paymentMethod": 1 }`
  - `{ "createdAt": 1 }` (Reporting intervals)

---

### 3.5 `ingredients` (Raw Material Catalog)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678920" },
  "ingredientCode": "ING-CHICKEN",
  "name": { "en": "Chicken (Broiler)", "bn": "ব্রয়লার চিকেন" },
  "baseUnit": "kg", // Standardized base unit: "kg" | "g" | "pcs" | "litre" | "ml"
  "currentStock": 42.50,
  "minimumThreshold": 10.00,
  "defaultVendor": "Mirpur Market",
  "createdAt": "2026-10-11T08:00:00Z"
}
```
- **Indexes**: `{ "ingredientCode": 1 }` (UNIQUE)

---

### 3.6 `recipes` (Bill of Materials with Versioning)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678904" },
  "menuItemId": { "$oid": "6708b1a2f4e8c12345678902" }, // Thai Soup
  "version": 1,
  "isActive": true,
  "effectiveFrom": "2026-10-11T00:00:00Z",
  "ingredients": [
    {
      "ingredientId": { "$oid": "6708b1a2f4e8c12345678920" }, // Chicken
      "quantity": 0.150, // 150 grams = 0.15 kg
      "unit": "kg"
    },
    {
      "ingredientId": { "$oid": "6708b1a2f4e8c12345678925" }, // Prawn
      "quantity": 0.050, // 50 grams
      "unit": "kg"
    }
  ]
}
```
- **Indexes**: `{ "menuItemId": 1, "version": 1 }` (UNIQUE)

---

### 3.7 `inventory_batches` (FIFO Purchase Batches)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678930" },
  "batchNumber": "BATCH-20261011-001",
  "ingredientId": { "$oid": "6708b1a2f4e8c12345678920" },
  "supplierId": { "$oid": "6708b1a2f4e8c12345678940" }, // Mirpur Market
  "receivedDate": "2026-10-11T06:30:00Z",
  "initialQuantity": 25.00,
  "remainingQuantity": 18.50,
  "unitCost": 220.00, // ৳220 per kg
  "totalCost": 5500.00,
  "bazarBillId": { "$oid": "6708b1a2f4e8c12345678950" },
  "status": "ACTIVE", // "ACTIVE" | "DEPLETED"
  "createdAt": "2026-10-11T06:30:00Z"
}
```
- **Indexes**:
  - `{ "ingredientId": 1, "status": 1, "receivedDate": 1 }` **[Critical FIFO consumption lookup]**
  - `{ "bazarBillId": 1 }`

---

### 3.8 `stock_movements` (Immutable Inventory Movement Ledger)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678960" },
  "movementType": "RECIPE_CONSUMPTION", // "PURCHASE_RECEIPT" | "RECIPE_CONSUMPTION" | "WASTAGE" | "MANUAL_ADJUSTMENT"
  "ingredientId": { "$oid": "6708b1a2f4e8c12345678920" },
  "batchId": { "$oid": "6708b1a2f4e8c12345678930" },
  "quantityDelta": -0.150, // Consumed 150g
  "unit": "kg",
  "unitCost": 220.00,
  "totalValuationDelta": -33.00, // COGS contribution = ৳33.00
  "referenceOrderId": { "$oid": "6708b1a2f4e8c12345678910" },
  "reason": "Fulfilled in Order #CLS-89214",
  "actorId": { "$oid": "6708b1a2f4e8c12345678901" },
  "timestamp": "2026-10-11T12:05:00Z"
}
```
- **Indexes**:
  - `{ "ingredientId": 1, "timestamp": -1 }`
  - `{ "referenceOrderId": 1 }`
  - `{ "batchId": 1 }`

---

### 3.9 `bazar_bills` (Market Purchasing Records)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678950" },
  "billNumber": "BAZAR-20261011-01",
  "date": "2026-10-11",
  "supplierId": { "$oid": "6708b1a2f4e8c12345678940" }, // Mirpur Market
  "vendorName": "Mirpur Market",
  "items": [
    {
      "ingredientId": { "$oid": "6708b1a2f4e8c12345678920" },
      "itemName": "Chicken (Broiler)",
      "quantity": 25.00,
      "unit": "kg",
      "unitPrice": 220.00,
      "lineTotal": 5500.00
    },
    {
      "ingredientId": { "$oid": "6708b1a2f4e8c12345678921" },
      "itemName": "Bread Bun",
      "quantity": 60.00,
      "unit": "pcs",
      "unitPrice": 15.00,
      "lineTotal": 900.00
    }
  ],
  "todayBill": 6400.00,
  "previousDue": 3200.00,
  "totalPayable": 9600.00,
  "immediatePaid": 6000.00,
  "remainingDue": 3600.00,
  "memoNumber": "Memo #482",
  "paymentMethod": "Cash Drawer",
  "createdBy": { "$oid": "6708b1a2f4e8c12345678901" },
  "createdAt": "2026-10-11T06:30:00Z"
}
```
- **Indexes**:
  - `{ "billNumber": 1 }` (UNIQUE)
  - `{ "supplierId": 1, "date": -1 }`

---

### 3.10 `suppliers` & `supplier_transactions`
```json
// suppliers collection:
{
  "_id": { "$oid": "6708b1a2f4e8c12345678940" },
  "name": "Mirpur Market",
  "category": "Poultry & Raw Veg",
  "contactPhone": "01911223344",
  "openingBalance": 1000.00,
  "currentDue": 3600.00,
  "updatedAt": "2026-10-11T06:30:00Z"
}

// supplier_transactions collection:
{
  "_id": { "$oid": "6708b1a2f4e8c12345678970" },
  "supplierId": { "$oid": "6708b1a2f4e8c12345678940" },
  "type": "PAYMENT", // "BILL" | "PAYMENT"
  "amount": 6000.00,
  "paymentMethod": "Cash",
  "referenceBillId": { "$oid": "6708b1a2f4e8c12345678950" },
  "balanceAfter": 3600.00,
  "disbursedBy": { "$oid": "6708b1a2f4e8c12345678901" },
  "timestamp": "2026-10-11T06:30:00Z"
}
```
- **Indexes**: `{ "supplierId": 1, "timestamp": -1 }`

---

### 3.11 `cashbook_entries` (Physical Drawer Cash Movements)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678980" },
  "businessDate": "2026-10-11",
  "entryType": "SUPPLIER_PAYMENT", // "CASH_SALE" | "CAPITAL_RECEIPT" | "OPERATING_EXPENSE" | "SUPPLIER_PAYMENT" | "REFUND"
  "flowDirection": "OUT", // "IN" | "OUT"
  "amount": 6000.00,
  "category": "Mirpur Market Bazar",
  "description": "Cash paid for chicken and bread buns",
  "referenceId": { "$oid": "6708b1a2f4e8c12345678950" },
  "actorId": { "$oid": "6708b1a2f4e8c12345678901" },
  "timestamp": "2026-10-11T06:30:00Z"
}
```
- **Indexes**: `{ "businessDate": 1, "flowDirection": 1 }`

---

### 3.12 `daily_closings` (Immutable Shift Closings) & `closing_adjustments`
```json
// daily_closings collection:
{
  "_id": { "$oid": "6708b1a2f4e8c12345678990" },
  "closingDate": "2026-10-11",
  "shiftName": "Day Close",
  "cashierId": { "$oid": "6708b1a2f4e8c12345678901" },
  "openingCash": 5000.00,
  "cashSales": 34200.00,
  "cashReceipts": 0.00,
  "cashExpenses": 2400.00,
  "cashSupplierPayments": 6000.00,
  "cashRefunds": 300.00,
  "expectedClosingCash": 30500.00,
  "countedCash": 30450.00,
  "variance": -50.00, // Shortage ৳50
  "varianceReason": "Coin round-off difference during peak rush",
  "isFinalized": true,
  "lockedAt": "2026-10-11T23:30:00Z"
}

// closing_adjustments collection (Linked correction entries):
{
  "_id": { "$oid": "6708b1a2f4e8c12345678995" },
  "closingId": { "$oid": "6708b1a2f4e8c12345678990" },
  "adjustmentAmount": -50.00,
  "reason": "Missing launch expense slip for ৳50 verified by Owner",
  "authorizedBy": { "$oid": "6708b1a2f4e8c12345678900" }, // Owner
  "timestamp": "2026-10-12T09:00:00Z"
}
```
- **Indexes**: `{ "closingDate": 1 }` (UNIQUE), `{ "closingId": 1 }`

---

### 3.13 `audit_logs` (Tamper-Evident Security Log)
```json
{
  "_id": { "$oid": "6708b1a2f4e8c12345678999" },
  "action": "AUDIT_STOCK_OVERRIDE", // "DISCOUNT_OVERRIDE" | "REFUND_OVER_LIMIT" | "PAYMENT_MANUAL_VERIFIED" | "CLOSING_ADJUSTMENT"
  "actorId": { "$oid": "6708b1a2f4e8c12345678901" },
  "actorRole": "Cashier",
  "entityCollection": "orders",
  "entityId": { "$oid": "6708b1a2f4e8c12345678910" },
  "details": {
    "shortfallIngredient": "Chicken (Broiler)",
    "shortfallQuantity": 1.5,
    "reason": "Morning bazar shipment in kitchen but unentered in software"
  },
  "ipAddress": "192.168.1.45",
  "timestamp": "2026-10-11T12:05:00Z"
}
```
- **Indexes**: `{ "timestamp": -1 }`, `{ "action": 1 }`, `{ "entityId": 1 }`
