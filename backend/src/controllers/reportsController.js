const { pool } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

/**
 * GET /api/reports
 * list all generated reports.
 */
const getReports = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM compliance_reports ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/reports/generate
 * trigger report generation. Body: { type: "DAILY"|"WEEKLY", periodStart, periodEnd }
 * For now, just create a placeholder report.
 */
const generateReport = async (req, res, next) => {
  try {
    const { type, periodStart, periodEnd } = req.body;
    
    if (!type || !periodStart || !periodEnd) {
      return res.status(400).json({ error: true, message: 'type, periodStart, and periodEnd are required' });
    }

    const id = uuidv4();
    const summaryMarkdown = `# Placeholder Report (${type})\nThis is a placeholder report generated for the period ${periodStart} to ${periodEnd}. AI-powered generation will be added in Stage 5.`;

    await pool.execute(
      `INSERT INTO compliance_reports (id, report_type, period_start, period_end, total_events, critical_events, compliance_score, regulations_checked, summary_markdown)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, type, new Date(periodStart), new Date(periodEnd), 0, 0, 100, JSON.stringify([]), summaryMarkdown]
    );

    const [rows] = await pool.execute('SELECT * FROM compliance_reports WHERE id = ?', [id]);
    
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getReports, generateReport };
