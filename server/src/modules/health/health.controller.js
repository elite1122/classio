/**
 * Health Check Controller
 */
const { getConnectionState } = require('../../config/db');
const config = require('../../config/env');

function getHealthStatus(req, res) {
  const dbState = getConnectionState();

  const status = {
    service: 'Classio Restaurant Management API',
    status: 'ONLINE',
    timestamp: new Date().toISOString(),
    environment: config.env,
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      connected: dbState.isConnected,
      databaseName: dbState.databaseName || 'None',
      driver: 'Official Native MongoDB Driver (No Mongoose)',
      statusMessage: dbState.isConnected
        ? 'Connected to MongoDB Atlas'
        : dbState.error || 'Awaiting credentials'
    },
    localization: {
      currency: config.currency,
      timezone: config.timezone
    }
  };

  res.status(200).json({
    success: true,
    data: status
  });
}

module.exports = { getHealthStatus };
