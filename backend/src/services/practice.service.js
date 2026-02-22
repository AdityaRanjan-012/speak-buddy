const aiService = require('./ai.service');
const Session = require('../models/Session');
const { updateProgress } = require('./interview.service');

const VALID_SCENARIOS = [
    'Self Introduction',
    'Project Explanation',
    'Status Update',
    'Manager Communication',
    'Client Communication',
];

/**
 * Get a practice scenario prompt from AI.
 */
const startPractice = async (scenario) => {
    if (!VALID_SCENARIOS.includes(scenario)) {
        throw Object.assign(new Error('Invalid scenario selected.'), { statusCode: 400 });
    }

    const practicePrompt = await aiService.generatePracticePrompt(scenario);

    const session = await Session.create({
        userId: null, // filled in controller
        sessionType: 'practice',
        scenario,
        status: 'in-progress',
    });

    return { sessionId: session._id, practicePrompt };
};

/**
 * Evaluate a practice answer.
 */
const evaluateAnswer = async (question, transcript, scenario) => {
    const feedback = await aiService.evaluateAnswer(question, transcript, scenario);
    return feedback;
};

/**
 * Complete a practice session.
 */
const completePractice = async (userId, sessionId, feedbacks) => {
    const session = await Session.findOneAndUpdate(
        { _id: sessionId },
        { userId, feedbacks, status: 'completed' },
        { new: true, runValidators: true }
    );

    if (!session) throw Object.assign(new Error('Session not found.'), { statusCode: 404 });

    await session.save();
    await updateProgress(userId, session);

    return session;
};

module.exports = { startPractice, evaluateAnswer, completePractice, VALID_SCENARIOS };
