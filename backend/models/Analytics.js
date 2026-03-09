const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    articleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    views: { type: Number, default: 0 },
    duration: { type: Number, default: 0 }, // time spent in seconds
    date: { type: Date, default: () => new Date().setHours(0, 0, 0, 0) },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analytics', analyticsSchema);
