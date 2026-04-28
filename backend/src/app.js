require('dotenv').config();
const express = require('express');
const cors = require('cors');
const logger = require('./config/logger');
const errorHandler = require('./middleware/errorHandler');

// Route modules
const healthRouter = require('./routes/health');
const eventsRouter = require('./routes/events');
const complianceRouter = require('./routes/compliance');
const reportsRouter = require('./routes/reports');

const app = express();

// ─── CORS ─────────────────────────────────────────────────────────────────────
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? (process.env.ALLOWED_ORIGINS || '').split(',')
    : '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
};
app.use(cors(corsOptions));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Request Logging ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'http';
    logger[level] || logger.info;
    logger.info(
      `${req.method} ${req.originalUrl} ${res.statusCode} — ${duration}ms [${req.ip}]`
    );
  });
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/health', healthRouter);
app.use('/api/events', eventsRouter);
app.use('/api/compliance', complianceRouter);
app.use('/api/reports', reportsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { message: `Route not found: ${req.method} ${req.originalUrl}` },
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Stats Cron Job ───────────────────────────────────────────────────────────
const cron = require('node-cron');
const { pool } = require('./config/db');
const { emitStats } = require('./socket/socketManager');

cron.schedule('*/10 * * * * *', async () => {
  try {
    if (!pool) return;

    // 1. Total events last 24h
    const [totalRows] = await pool.execute(
      'SELECT COUNT(*) as count FROM scada_events WHERE created_at >= NOW() - INTERVAL 1 DAY'
    );
    const totalEvents24h = totalRows[0]?.count || 0;

    // 2. Count by severity (all time or 24h? Assume 24h for dashboard, but let's just do 24h or all time. The prompt says "total events last 24h", and "Count by severity". We'll do all time for severity or 24h. Let's do 24h for relevance)
    const [severityRows] = await pool.execute(
      'SELECT severity, COUNT(*) as count FROM scada_events WHERE created_at >= NOW() - INTERVAL 1 DAY GROUP BY severity'
    );
    const severityCount = severityRows.reduce((acc, row) => {
      acc[row.severity] = row.count;
      return acc;
    }, {});

    // 3. Events per site (last 24h)
    const [siteRows] = await pool.execute(
      'SELECT site, COUNT(*) as count FROM scada_events WHERE created_at >= NOW() - INTERVAL 1 DAY GROUP BY site'
    );
    const eventsPerSite = siteRows.reduce((acc, row) => {
      acc[row.site] = row.count;
      return acc;
    }, {});

    // 4. Acknowledged vs unacknowledged ratio (last 24h)
    const [ackRows] = await pool.execute(
      'SELECT is_acknowledged, COUNT(*) as count FROM scada_events WHERE created_at >= NOW() - INTERVAL 1 DAY GROUP BY is_acknowledged'
    );
    let acknowledged = 0;
    let unacknowledged = 0;
    ackRows.forEach(row => {
      if (row.is_acknowledged) acknowledged = row.count;
      else unacknowledged = row.count;
    });

    const stats = {
      totalEvents24h,
      severityCount,
      eventsPerSite,
      acknowledged,
      unacknowledged,
      timestamp: new Date().toISOString()
    };

    emitStats(stats);
  } catch (err) {
    logger.error('Error running stats cron job:', err.message);
  }
});

module.exports = app;
