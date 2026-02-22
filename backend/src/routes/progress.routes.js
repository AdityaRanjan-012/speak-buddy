const express = require('express');
const router = express.Router();
const { getDashboard, getHistory, getSessionDetail } = require('../controllers/progress.controller');
const { protect } = require('../middleware/auth');

router.get('/', protect, getDashboard);
router.get('/history', protect, getHistory);
router.get('/session/:id', protect, getSessionDetail);

module.exports = router;
