const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Progress = require('../models/Progress');

const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

const register = async (name, email, password) => {
    const existing = await User.findOne({ email });
    if (existing) {
        const err = new Error('An account with this email already exists.');
        err.statusCode = 409;
        throw err;
    }

    const user = await User.create({ name, email, password });

    // Initialize a progress document for this user
    await Progress.create({ userId: user._id });

    const token = generateToken(user._id);
    return {
        token,
        user: { id: user._id, name: user.name, email: user.email },
    };
};

const login = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    const token = generateToken(user._id);
    return {
        token,
        user: { id: user._id, name: user.name, email: user.email },
    };
};

const getProfile = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        const err = new Error('User not found.');
        err.statusCode = 404;
        throw err;
    }
    return { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt };
};

module.exports = { register, login, getProfile };
