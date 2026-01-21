const mongoose = require('mongoose');

const noteHistorySchema = new mongoose.Schema({
    noteId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Note',
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    editedAt: {
        type: Date,
        default: Date.now,
    },
    tags: [String],
}, { timestamps: true });

const NoteHistory = mongoose.model('NoteHistory', noteHistorySchema);
module.exports = NoteHistory;
