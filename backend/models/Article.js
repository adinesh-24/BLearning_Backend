const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: {
        type: String,
        required: true,
        enum: ['Tamil', 'English', 'Maths', 'Science', 'Social Science']
    },
    contentBlocks: [{
        type: { type: String, enum: ['text', 'image', 'video'], required: true },
        value: { type: String, required: true }
    }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);
