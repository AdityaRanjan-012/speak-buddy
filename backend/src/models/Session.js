const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    question: { type: String, required: true },
    transcript: { type: String, required: true },
    mistakes: [String],
    correctedSentence: { type: String },
    professionalVersion: { type: String },
    fluencyScore: { type: Number, min: 0, max: 10 },
    confidenceScore: { type: Number, min: 0, max: 10 },
    clarityScore: { type: Number, min: 0, max: 10 },
    feedback: { type: String },
    averageScore: { type: Number },
});

const sessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        sessionType: {
            type: String,
            enum: ['interview', 'practice'],
            required: true,
        },
        // For interview sessions
        interviewType: {
            type: String,
            enum: ['HR', 'Managerial', 'Technical', null],
            default: null,
        },
        // For practice sessions
        scenario: {
            type: String,
            enum: [
                'Self Introduction',
                'Project Explanation',
                'Status Update',
                'Manager Communication',
                'Client Communication',
                null,
            ],
            default: null,
        },
        feedbacks: [feedbackSchema],
        overallFluency: { type: Number, default: 0 },
        overallConfidence: { type: Number, default: 0 },
        overallClarity: { type: Number, default: 0 },
        overallScore: { type: Number, default: 0 },
        totalQuestions: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['in-progress', 'completed'],
            default: 'in-progress',
        },
    },
    { timestamps: true }
);

// Compute overall scores before saving
sessionSchema.pre('save', function (next) {
    if (this.feedbacks && this.feedbacks.length > 0) {
        const count = this.feedbacks.length;
        this.overallFluency = +(this.feedbacks.reduce((s, f) => s + (f.fluencyScore || 0), 0) / count).toFixed(1);
        this.overallConfidence = +(this.feedbacks.reduce((s, f) => s + (f.confidenceScore || 0), 0) / count).toFixed(1);
        this.overallClarity = +(this.feedbacks.reduce((s, f) => s + (f.clarityScore || 0), 0) / count).toFixed(1);
        this.overallScore = +((this.overallFluency + this.overallConfidence + this.overallClarity) / 3).toFixed(1);
        this.totalQuestions = count;
    }
    next();
});

module.exports = mongoose.model('Session', sessionSchema);
