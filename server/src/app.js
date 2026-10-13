/**
 * Express Application Assembly
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Route modules
const healthRoutes = require('./modules/health/health.routes');
const menuRoutes = require('./modules/menu/menu.routes');
const deliveryRoutes = require('./modules/delivery/delivery.routes');
const orderRoutes = require('./modules/orders/order.routes');
const authRoutes = require('./modules/auth/auth.routes');
const posRoutes = require('./modules/pos/pos.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const kitchenRoutes = require('./modules/kitchen/kitchen.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const suppliersRoutes = require('./modules/suppliers/suppliers.routes');
const bazarRoutes = require('./modules/bazar/bazar.routes');
const accountingRoutes = require('./modules/accounting/accounting.routes');
const reportsRoutes = require('./modules/reports/reports.routes');
const dailySheetsRoutes = require('./modules/daily_sheets/daily_sheets.routes');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.env === 'development' ? true : config.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key']
}));

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Global rate limiting for API
app.use('/api', apiLimiter);

// Mount routes
app.use('/api/health', healthRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/delivery-zones', deliveryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/pos', posRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/kitchen', kitchenRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/bazar', bazarRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/daily-sheets', dailySheetsRoutes);

// Root greeting
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Classio Restaurant Management API',
    version: '1.0.0',
    documentation: '/api/health',
    status: 'ONLINE'
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
