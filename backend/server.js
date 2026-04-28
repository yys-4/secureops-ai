require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/socket/socketManager');
const { connectDB } = require('./src/config/db');
const { startSimulator } = require('./src/services/scadaSimulator');
const logger = require('./src/config/logger');

const PORT = parseInt(process.env.PORT, 10) || 3001;

// ─── Create HTTP Server ───────────────────────────────────────────────────────
const server = http.createServer(app);

// ─── Attach Socket.IO ─────────────────────────────────────────────────────────
initSocket(server);

// ─── Startup Sequence ─────────────────────────────────────────────────────────
const startServer = async () => {
  // 1. Connect to MySQL (with retry logic built into connectDB)
  await connectDB(3, 5000);

  // 2. Start HTTP server
  server.listen(PORT, () => {
    logger.info('═══════════════════════════════════════════');
    logger.info('  🛡️  SecureOps AI — Server running');
    logger.info(`  ▶  PORT        : ${PORT}`);
    logger.info(`  ▶  ENV         : ${process.env.NODE_ENV || 'development'}`);
    logger.info(`  ▶  PID         : ${process.pid}`);
    logger.info('  ▶  API Base    : /api');
    logger.info('  ▶  Health      : GET /api/health');
    logger.info('═══════════════════════════════════════════');
  });

  // 3. Start SCADA event simulator in development
  if (process.env.NODE_ENV !== 'production') {
    startSimulator();
  }
};

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — gracefully shutting down...`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force exit after 10s
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer();
