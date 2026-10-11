/**
 * Order Request Validation Helper
 */
const { PAYMENT_METHODS, FULFILLMENT_TYPES } = require('../../config/constants');

function validateCreateOrderRequest(body) {
  const errors = [];

  if (!body) {
    return ['Request body cannot be empty'];
  }

  // Fulfillment type
  const allowedFulfillment = Object.values(FULFILLMENT_TYPES);
  if (!body.fulfillmentType || !allowedFulfillment.includes(body.fulfillmentType)) {
    errors.push(`Invalid fulfillmentType. Must be one of: ${allowedFulfillment.join(', ')}`);
  }

  // Customer contact details
  if (!body.customer) {
    errors.push('Customer details are required.');
  } else {
    if (!body.customer.name || typeof body.customer.name !== 'string' || body.customer.name.trim().length < 2) {
      errors.push('Customer name must be at least 2 characters.');
    }
    const cleanPhone = String(body.customer.phone || '').trim().replace(/[-\s]/g, '');
    const phoneRegex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
    if (!phoneRegex.test(cleanPhone)) {
      errors.push('Please provide a valid Bangladeshi mobile number (e.g. 01712345678).');
    }
    if (body.fulfillmentType === FULFILLMENT_TYPES.DELIVERY) {
      if (!body.customer.address || typeof body.customer.address !== 'string' || body.customer.address.trim().length < 5) {
        errors.push('A detailed delivery street address is required for home delivery.');
      }
      if (!body.deliveryZoneId) {
        errors.push('deliveryZoneId is required for home delivery.');
      }
    }
  }

  // Line items
  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push('Order must contain at least one menu item.');
  } else {
    body.items.forEach((item, index) => {
      if (!item.itemId) {
        errors.push(`Item at index ${index} must have a valid itemId.`);
      }
      const qty = parseInt(item.quantity, 10);
      if (isNaN(qty) || qty <= 0 || qty > 50) {
        errors.push(`Item at index ${index} must have a quantity between 1 and 50.`);
      }
    });
  }

  // Payment method
  const allowedMethods = Object.values(PAYMENT_METHODS);
  if (!body.paymentMethod || !allowedMethods.includes(body.paymentMethod)) {
    errors.push(`Invalid paymentMethod. Must be one of: ${allowedMethods.join(', ')}`);
  }

  // Digital payments mandate TrxID
  if ((body.paymentMethod === 'bKash' || body.paymentMethod === 'Nagad') && (!body.trxId || String(body.trxId).trim().length < 4)) {
    errors.push('A valid Transaction ID (TrxID) is required for bKash/Nagad payments.');
  }

  return errors;
}

module.exports = { validateCreateOrderRequest };
