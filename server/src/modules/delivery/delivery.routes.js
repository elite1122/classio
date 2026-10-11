/**
 * Delivery Areas API Routes
 */
const express = require('express');
const { listDeliveryZones } = require('./delivery.controller');

const router = express.Router();

router.get('/', listDeliveryZones);

module.exports = router;
