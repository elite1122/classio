/**
 * System-Wide Enums and Constants
 */

const ROLES = Object.freeze({
  OWNER: 'Owner',
  CASHIER: 'Cashier',
  KITCHEN: 'Kitchen',
  INVENTORY_MGR: 'Inventory Manager'
});

const ORDER_STATUS = Object.freeze({
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  IN_PREPARATION: 'In Preparation',
  READY: 'Ready',
  FULFILLED: 'Fulfilled',
  CANCELLED: 'Cancelled'
});

const PAYMENT_STATUS = Object.freeze({
  UNPAID: 'Unpaid',
  VERIFICATION_PENDING: 'Verification Pending',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially Refunded'
});

const PAYMENT_METHODS = Object.freeze({
  CASH: 'Cash',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  CARD: 'Card',
  BANK: 'Bank'
});

const FULFILLMENT_TYPES = Object.freeze({
  DINE_IN: 'Dine-In',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery'
});

const STOCK_MOVEMENT_TYPES = Object.freeze({
  PURCHASE_RECEIPT: 'PURCHASE_RECEIPT',
  RECIPE_CONSUMPTION: 'RECIPE_CONSUMPTION',
  WASTAGE: 'WASTAGE',
  MANUAL_ADJUSTMENT: 'MANUAL_ADJUSTMENT'
});

const UNITS = Object.freeze({
  KG: 'kg',
  G: 'g',
  LITRE: 'litre',
  ML: 'ml',
  PCS: 'pcs'
});

module.exports = {
  ROLES,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHODS,
  FULFILLMENT_TYPES,
  STOCK_MOVEMENT_TYPES,
  UNITS
};
