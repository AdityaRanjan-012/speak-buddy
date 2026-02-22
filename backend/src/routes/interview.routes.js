const express = require('express');
const router = express.Router();
const { startInterview, evaluateAnswer, completeInterview } = require('../controllers/interview.controller');
const { protect } = require('../middleware/auth');

router.post('/start', protect, startInterview);
router.post('/evaluate', protect, evaluateAnswer);
router.post('/complete', protect, completeInterview);

module.exports = router;
