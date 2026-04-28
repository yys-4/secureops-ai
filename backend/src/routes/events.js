const express = require('express');
const router = express.Router();
const { getEvents, getEventById, acknowledgeEvent } = require('../controllers/eventController');

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/:id/acknowledge', acknowledgeEvent);

module.exports = router;
