const { pool } = require('../config/db');

/**
 * GET /api/compliance
 * list all compliance analyses, sorted by created_at desc, limit 20.
 */
const getCompliance = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM compliance_analyses ORDER BY created_at DESC LIMIT 20'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/compliance/analyze
 * trigger AI analysis for a specific event. Body: { eventId: string }.
 * Returns a placeholder for now.
 */
const analyzeEvent = async (req, res, next) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: true, message: 'eventId is required' });
    }

    // Verify event exists
    const [events] = await pool.execute('SELECT id FROM scada_events WHERE id = ?', [eventId]);
    if (!events.length) {
      return res.status(404).json({ error: true, message: 'Event not found' });
    }

    res.json({ status: "pending", message: "AI service will be connected in Stage 5" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCompliance, analyzeEvent };
