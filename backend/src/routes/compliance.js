const express = require('express');
const router = express.Router();
const { getCompliance, analyzeEvent } = require('../controllers/complianceController');

router.get('/', getCompliance);
router.post('/analyze', analyzeEvent);

module.exports = router;
