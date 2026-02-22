const mongoose = require('mongoose');

const mistakeSchema = new mongoose.Schema({
    mistake: String,
    count: { type: Number, default: 1 },
});

const progressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        totalSessions: { type: Number, default: 0 },
        totalInterviews: { type: Number, default: 0 },
        totalPractices: { type: Number, default: 0 },
        averageFluency: { type: Number, default: 0 },
        averageConfidence: { type: Number, default: 0 },
        averageClarity: { type: Number, default: 0 },
        readinessScore: { type: Number, default: 0 },
        commonMistakes: [mistakeSchema],
        sessionHistory: [
            {
                sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
                sessionType: String,
                interviewType: String,
                scenario: String,
                overallScore: Number,
                date: { type: Date, default: Date.now },
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model('Progress', progressSchema);
