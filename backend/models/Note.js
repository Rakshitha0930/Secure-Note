const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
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
    tags: {
        type: [String],
        default: [],
    },
    isPinned: {
        type: Boolean,
        default: false,
    },
    pin: {
        type: String,
        default: null,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
        index: { expires: '7d' } // Automatically delete note after 7 days in trash
    },
    reminder: {
        type: Date,
        default: null,
    },
    failCount: {
        type: Number,
        default: 0,
    },
    lockoutUntil: {
        type: Date,
        default: null,
    },
    isArchived: {
        type: Boolean,
        default: false,
    },
    isReminded: {
        type: Boolean,
        default: false,
    },
    resetPinToken: String,
    resetPinExpires: Date,
    expiresAt: {
        type: Date,
        default: null,
        index: { expires: '0s' } // TTL index: deletes doc when current time > expiresAt
    }
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);
module.exports = Note;
