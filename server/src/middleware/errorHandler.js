/**
 * Centralized Safe Error Handling Middleware
 */

const config = require('../config/env');

/**
 * 404 Not Found Handler
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} not found on this server.`
    }
  });
}

/**
 * Global Error Handler
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const errorCode = err.code || 'INTERNAL_SERVER_ERROR';

  // Safe user-facing message
  const message = (statusCode === 500 && config.env === 'production')
    ? 'An unexpected internal server error occurred.'
    : err.message || 'An unexpected error occurred.';

  // Log error details safely on server
  console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}:`, err);

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      ...(err.details ? { details: err.details } : {}),
      ...(config.env === 'development' && statusCode === 500 ? { stack: err.stack } : {})
    }
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
