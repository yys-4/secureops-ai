const express = require('express');
const router = express.Router();

const { pool } = require('../config/db');
const { testConnections } = require('../config/azure');

/**
 * GET /api/health
 * Returns server health status.
 */
router.get('/', async (req, res) => {
  // Check database connection
  let databaseStatus = 'disconnected';
  try {
    const connection = await pool.getConnection();
    databaseStatus = 'connected';
    connection.release();
  } catch (err) {
    // disconnected
  }

  // Check Azure connections
  const azureStatusResult = await testConnections();

  res.json({
    status: databaseStatus === 'connected' && azureStatusResult.overall !== 'failed' ? 'ok' : 'degraded',
    service: 'SecureOps AI Backend',
    version: process.env.npm_package_version || '1.0.0',
    timestamp: new Date().toISOString(),
    database: databaseStatus,
    azure: azureStatusResult.overall === 'connected' ? 'connected' : 'degraded'
  });
});

module.exports = router;
