const { pool } = require('../config/db');

/**
 * GET /api/events
 * query params: limit (default 50), severity (filter), site, acknowledged (bool), from (ISO date), to (ISO date). 
 * Returns paginated list with total count.
 */
const getEvents = async (req, res, next) => {
  try {
    const { 
      limit = 50, 
      severity, 
      site, 
      acknowledged, 
      from, 
      to,
      page = 1
    } = req.query;

    const limitNum = parseInt(limit, 10);
    const offset = (parseInt(page, 10) - 1) * limitNum;
    
    let whereClause = '1=1';
    const params = [];

    if (severity) {
      whereClause += ' AND severity = ?';
      params.push(severity.toUpperCase());
    }
    if (site) {
      whereClause += ' AND site = ?';
      params.push(site);
    }
    if (acknowledged !== undefined) {
      whereClause += ' AND is_acknowledged = ?';
      params.push(acknowledged === 'true' || acknowledged === '1' ? 1 : 0);
    }
    if (from) {
      whereClause += ' AND created_at >= ?';
      params.push(new Date(from));
    }
    if (to) {
      whereClause += ' AND created_at <= ?';
      params.push(new Date(to));
    }

    const countQuery = `SELECT COUNT(*) as total FROM scada_events WHERE ${whereClause}`;
    const dataQuery = `SELECT * FROM scada_events WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    
    const [countRows] = await pool.execute(countQuery, params);
    const total = countRows[0].total;

    const dataParams = [...params, limitNum, offset];
    const [rows] = await pool.execute(dataQuery, dataParams);

    res.json({ data: rows, total, page: parseInt(page, 10) });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/events/:id
 * single event with its compliance analysis if exists.
 */
const getEventById = async (req, res, next) => {
  try {
    const [eventRows] = await pool.execute(
      'SELECT * FROM scada_events WHERE id = ?',
      [req.params.id]
    );

    if (!eventRows.length) {
      return res.status(404).json({ error: true, message: 'Event not found' });
    }
    
    const event = eventRows[0];

    const [analysisRows] = await pool.execute(
      'SELECT * FROM compliance_analyses WHERE event_id = ?',
      [req.params.id]
    );

    if (analysisRows.length) {
      event.compliance_analysis = analysisRows[0];
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/events/:id/acknowledge
 * mark event as acknowledged, body: { acknowledgedBy: string }
 */
const acknowledgeEvent = async (req, res, next) => {
  try {
    const { acknowledgedBy } = req.body;
    if (!acknowledgedBy) {
      return res.status(400).json({ error: true, message: 'acknowledgedBy is required' });
    }

    const [result] = await pool.execute(
      'UPDATE scada_events SET is_acknowledged = 1, acknowledged_by = ?, acknowledged_at = NOW() WHERE id = ?',
      [acknowledgedBy, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ error: true, message: 'Event not found' });
    }

    res.json({ message: 'Event acknowledged successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, getEventById, acknowledgeEvent };
