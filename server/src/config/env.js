/**
 * Centralized Environment Configuration & Validation
 */
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from server/.env if present
dotenv.config({ path: path.resolve(__dirname, '../../../server/.env') });

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGODB_URI || '',
  dbName: process.env.DB_NAME || 'classio_db',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_classio_restaurant_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  currency: process.env.DEFAULT_CURRENCY || 'BDT',
  timezone: process.env.TIMEZONE || 'Asia/Dhaka',
  cashierMaxDiscountPercent: parseFloat(process.env.CASHIER_MAX_DISCOUNT_PERCENT || '5'),
  cashierMaxRefundAmount: parseFloat(process.env.CASHIER_MAX_REFUND_AMOUNT || '300')
};

// Validate critical parameters in production
if (config.env === 'production') {
  if (!config.mongoUri) {
    throw new Error('FATAL: MONGODB_URI is required in production environment.');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('FATAL: JWT_SECRET must be explicitly configured in production.');
  }
}

module.exports = config;
