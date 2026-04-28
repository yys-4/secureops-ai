const logger = require('../config/logger');

/**
 * Global Express error handler middleware.
 * Must be registered last (after all routes).
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  logger.error(`[${req.method}] ${req.path} — ${err.message}`, {
    statusCode,
    stack: err.stack,
    body: req.body,
  });

  res.status(statusCode).json({
    error: true,
    message: isProduction && statusCode === 500 ? 'Internal Server Error' : err.message,
    code: statusCode,
    timestamp: new Date().toISOString(),
    ...(isProduction ? {} : { stack: err.stack }),
  });
};

module.exports = errorHandler;
