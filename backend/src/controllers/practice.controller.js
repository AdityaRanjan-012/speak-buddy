const practiceService = require('../services/practice.service');

const startPractice = async (req, res, next) => {
    try {
        const { scenario } = req.body;
        const result = await practiceService.startPractice(scenario);
        // Attach userId to session
        const Session = require('../models/Session');
        await Session.findByIdAndUpdate(result.sessionId, { userId: req.user._id });
        res.status(200).json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

const evaluateAnswer = async (req, res, next) => {
    try {
        const { question, transcript, scenario } = req.body;
        if (!question || !transcript) {
            return res.status(400).json({ success: false, message: 'Question and transcript are required.' });
        }
        const feedback = await practiceService.evaluateAnswer(question, transcript, scenario || 'Self Introduction');
        res.status(200).json({ success: true, feedback });
    } catch (err) {
        next(err);
    }
};

const completePractice = async (req, res, next) => {
    try {
        const { sessionId, feedbacks } = req.body;
        if (!sessionId || !feedbacks) {
            return res.status(400).json({ success: false, message: 'sessionId and feedbacks are required.' });
        }
        const session = await practiceService.completePractice(req.user._id, sessionId, feedbacks);
        res.status(200).json({ success: true, session });
    } catch (err) {
        next(err);
    }
};

const getScenarios = async (req, res) => {
    res.status(200).json({ success: true, scenarios: practiceService.VALID_SCENARIOS });
};

module.exports = { startPractice, evaluateAnswer, completePractice, getScenarios };
