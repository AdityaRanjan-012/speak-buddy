const express = require('express');
const router = express.Router();
const { startPractice, evaluateAnswer, completePractice, getScenarios } = require('../controllers/practice.controller');
const { protect } = require('../middleware/auth');

router.get('/scenarios', protect, getScenarios);
router.post('/start', protect, startPractice);
router.post('/evaluate', protect, evaluateAnswer);
router.post('/complete', protect, completePractice);

module.exports = router;
