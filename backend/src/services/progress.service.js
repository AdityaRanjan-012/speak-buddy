const Progress = require('../models/Progress');
const Session = require('../models/Session');

const getDashboard = async (userId) => {
    const progress = await Progress.findOne({ userId });
    if (!progress) {
        return {
            totalSessions: 0,
            totalInterviews: 0,
            totalPractices: 0,
            averageFluency: 0,
            averageConfidence: 0,
            averageClarity: 0,
            readinessScore: 0,
            commonMistakes: [],
            sessionHistory: [],
        };
    }
    return progress;
};

const getSessionHistory = async (userId, limit = 10) => {
    const sessions = await Session.find({ userId, status: 'completed' })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('-feedbacks');
    return sessions;
};

const getSessionDetail = async (userId, sessionId) => {
    const session = await Session.findOne({ _id: sessionId, userId });
    if (!session) throw Object.assign(new Error('Session not found.'), { statusCode: 404 });
    return session;
};

module.exports = { getDashboard, getSessionHistory, getSessionDetail };
