const aiService = require('./ai.service');
const Session = require('../models/Session');
const Progress = require('../models/Progress');

/**
 * Start a new interview session — generate questions via AI.
 */
const startInterview = async (userId, interviewType) => {
    const questions = await aiService.generateInterviewQuestions(interviewType, 5);

    const session = await Session.create({
        userId,
        sessionType: 'interview',
        interviewType,
        status: 'in-progress',
    });

    return { sessionId: session._id, questions };
};

/**
 * Evaluate a single answer and return AI feedback.
 */
const evaluateAnswer = async (question, transcript, interviewType) => {
    const feedback = await aiService.evaluateAnswer(question, transcript, interviewType);
    return feedback;
};

/**
 * Complete an interview session — store all feedbacks & update progress.
 */
const completeInterview = async (userId, sessionId, feedbacks) => {
    const session = await Session.findOneAndUpdate(
        { _id: sessionId, userId },
        { feedbacks, status: 'completed' },
        { new: true, runValidators: true }
    );

    if (!session) throw Object.assign(new Error('Session not found.'), { statusCode: 404 });

    // Trigger save hooks to recalculate scores
    await session.save();

    // Update user progress
    await updateProgress(userId, session);

    return session;
};

const updateProgress = async (userId, session) => {
    let progress = await Progress.findOne({ userId });
    if (!progress) {
        progress = await Progress.create({ userId });
    }

    progress.totalSessions += 1;
    if (session.sessionType === 'interview') progress.totalInterviews += 1;
    else progress.totalPractices += 1;

    // Compute rolling averages
    const total = progress.totalSessions;
    progress.averageFluency = +(((progress.averageFluency * (total - 1) + session.overallFluency) / total).toFixed(1));
    progress.averageConfidence = +(((progress.averageConfidence * (total - 1) + session.overallConfidence) / total).toFixed(1));
    progress.averageClarity = +(((progress.averageClarity * (total - 1) + session.overallClarity) / total).toFixed(1));

    // Readiness score: weighted combination
    progress.readinessScore = Math.min(
        100,
        Math.round((progress.averageFluency * 10 + progress.averageConfidence * 10 + progress.averageClarity * 10) / 3)
    );

    // Aggregate common mistakes
    if (session.feedbacks) {
        session.feedbacks.forEach((fb) => {
            if (fb.mistakes) {
                fb.mistakes.forEach((mistake) => {
                    const existing = progress.commonMistakes.find(
                        (m) => m.mistake.toLowerCase() === mistake.toLowerCase()
                    );
                    if (existing) {
                        existing.count += 1;
                    } else {
                        progress.commonMistakes.push({ mistake, count: 1 });
                    }
                });
            }
        });
        // Keep only top 10 most common mistakes, sorted by frequency
        progress.commonMistakes.sort((a, b) => b.count - a.count);
        progress.commonMistakes = progress.commonMistakes.slice(0, 10);
    }

    // Prepend to history (keep last 20)
    progress.sessionHistory.unshift({
        sessionId: session._id,
        sessionType: session.sessionType,
        interviewType: session.interviewType,
        scenario: session.scenario,
        overallScore: session.overallScore,
        date: new Date(),
    });
    progress.sessionHistory = progress.sessionHistory.slice(0, 20);

    await progress.save();
};

module.exports = { startInterview, evaluateAnswer, completeInterview, updateProgress };
