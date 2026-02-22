const progressService = require('../services/progress.service');

const getDashboard = async (req, res, next) => {
    try {
        const data = await progressService.getDashboard(req.user._id);
        res.status(200).json({ success: true, data });
    } catch (err) {
        next(err);
    }
};

const getHistory = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const sessions = await progressService.getSessionHistory(req.user._id, limit);
        res.status(200).json({ success: true, sessions });
    } catch (err) {
        next(err);
    }
};

const getSessionDetail = async (req, res, next) => {
    try {
        const session = await progressService.getSessionDetail(req.user._id, req.params.id);
        res.status(200).json({ success: true, session });
    } catch (err) {
        next(err);
    }
};

module.exports = { getDashboard, getHistory, getSessionDetail };
