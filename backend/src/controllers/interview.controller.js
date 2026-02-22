const interviewService = require('../services/interview.service');

const startInterview = async (req, res, next) => {
    try {
        const { interviewType } = req.body;
        const validTypes = ['HR', 'Managerial', 'Technical'];
        if (!validTypes.includes(interviewType)) {
            return res.status(400).json({ success: false, message: 'Invalid interview type. Choose HR, Managerial, or Technical.' });
        }
        const result = await interviewService.startInterview(req.user._id, interviewType);
        res.status(200).json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

const evaluateAnswer = async (req, res, next) => {
    try {
        const { question, transcript, interviewType } = req.body;
        if (!question || !transcript) {
            return res.status(400).json({ success: false, message: 'Question and transcript are required.' });
        }
        const feedback = await interviewService.evaluateAnswer(question, transcript, interviewType || 'HR');
        res.status(200).json({ success: true, feedback });
    } catch (err) {
        next(err);
    }
};

const completeInterview = async (req, res, next) => {
    try {
        const { sessionId, feedbacks } = req.body;
        if (!sessionId || !feedbacks) {
            return res.status(400).json({ success: false, message: 'sessionId and feedbacks are required.' });
        }
        const session = await interviewService.completeInterview(req.user._id, sessionId, feedbacks);
        res.status(200).json({ success: true, session });
    } catch (err) {
        next(err);
    }
};

module.exports = { startInterview, evaluateAnswer, completeInterview };
