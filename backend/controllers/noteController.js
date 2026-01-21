const Note = require('../models/Note');
const NoteHistory = require('../models/NoteHistory');
const bcrypt = require('bcryptjs');

// @desc    Get all notes for authenticated user
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
    try {
        const { query } = req.query;
        let filter = { userId: req.user._id, isDeleted: false, isArchived: false };

        if (query) {
            filter.title = { $regex: query, $options: 'i' };
        }

        const notes = await Note.find(filter).sort({ isPinned: -1, createdAt: -1 });

        // Mask pinned note content
        const notesWithHiddenContent = notes.map(note => {
            if (note.pin && note.pin.length > 0) {
                return { ...note._doc, content: "", isProtected: true };
            }
            return note;
        });

        res.json(notesWithHiddenContent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all archived notes for authenticated user
// @route   GET /api/notes/archive
// @access  Private
const getArchivedNotes = async (req, res) => {
    try {
        const notes = await Note.find({ userId: req.user._id, isArchived: true, isDeleted: false }).sort({ createdAt: -1 });

        // Mask pinned/protected note content if needed (logic same as getNotes)
        const notesWithHiddenContent = notes.map(note => {
            if (note.pin && note.pin.length > 0) {
                return { ...note._doc, content: "", isProtected: true };
            }
            return note;
        });

        res.json(notesWithHiddenContent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
    const { title, content, tags, isPinned, pin, reminder, isArchived, expiresAt } = req.body;

    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required' });
    }

    try {
        const note = new Note({
            userId: req.user._id,
            title,
            content,
            tags,
            isPinned,
            pin: pin ? await bcrypt.hash(pin, 10) : null,
            reminder,
            isArchived,
            expiresAt,
        });

        const createdNote = await note.save();
        res.status(201).json(createdNote);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
    const { title, content, tags, isPinned, pin, reminder, isArchived, expiresAt } = req.body;

    try {
        const note = await Note.findById(req.params.id);

        if (note) {
            if (note.userId.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized to update this note' });
            }

            // Save history snapshot before updating if content/title changed
            // We must check for changes BEFORE updating the note object
            const isTitleChanged = title !== undefined && title !== note.title;
            const isContentChanged = content !== undefined && content !== note.content;

            if (isTitleChanged || isContentChanged) {
                await NoteHistory.create({
                    noteId: note._id,
                    userId: req.user._id,
                    title: note.title, // Save OLD title
                    content: note.content, // Save OLD content
                    tags: note.tags,
                    editedAt: new Date(),
                });
            }

            note.title = title || note.title;
            note.content = content || note.content;
            note.tags = tags || note.tags;
            note.isPinned = isPinned !== undefined ? isPinned : note.isPinned;

            if (pin) {
                note.pin = await bcrypt.hash(pin, 10);
            }

            if (reminder !== undefined) {
                note.reminder = reminder;
                note.isReminded = false;
            }
            note.isArchived = isArchived !== undefined ? isArchived : note.isArchived;

            // Allow updating expiration time (or removing it by passing null)
            if (expiresAt !== undefined) {
                note.expiresAt = expiresAt;
            }

            const updatedNote = await note.save();
            res.json(updatedNote);
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Soft Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (note) {
            if (note.userId.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized to delete this note' });
            }

            // Soft delete
            note.isDeleted = true;
            note.deletedAt = new Date();
            await note.save();

            res.json({ message: 'Note moved to trash' });
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Trash Notes
// @route   GET /api/notes/trash
// @access  Private
const getTrashNotes = async (req, res) => {
    try {
        const notes = await Note.find({ userId: req.user._id, isDeleted: true }).sort({ deletedAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Empty Trash
// @route   DELETE /api/notes/trash
// @access  Private
const emptyTrash = async (req, res) => {
    try {
        await Note.deleteMany({ userId: req.user._id, isDeleted: true });
        res.json({ message: 'Trash emptied successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Restore Note
// @route   PUT /api/notes/restore/:id
// @access  Private
const restoreNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Note not found' });
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        note.isDeleted = false;
        note.deletedAt = null;
        await note.save();
        res.json({ message: 'Note restored' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Permanently Delete Note
// @route   DELETE /api/notes/permanent/:id
// @access  Private
const permanentDeleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Note not found' });
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await note.deleteOne();
        res.json({ message: 'Note permanently deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify PIN and return content
// @route   POST /api/notes/unlock/:id
// @access  Private
const unlockNote = async (req, res) => {
    const { pin } = req.body;
    try {
        const note = await Note.findById(req.params.id);
        if (!note) return res.status(404).json({ message: "Note not found" });
        if (note.userId.toString() !== req.user._id.toString()) return res.status(401).json({ message: "Not authorized" });

        // Check Lockout
        if (note.lockoutUntil && note.lockoutUntil > Date.now()) {
            const minutesLeft = Math.ceil((note.lockoutUntil - Date.now()) / 60000);
            return res.status(403).json({ message: `Too many attempts. Try again in ${minutesLeft} minutes.` });
        }

        const isMatch = await bcrypt.compare(pin, note.pin);

        if (!isMatch) {
            note.failCount = (note.failCount || 0) + 1;

            if (note.failCount >= 3) {
                note.lockoutUntil = Date.now() + 15 * 60 * 1000; // 15 minutes
                await note.save();
                return res.status(403).json({ message: "Too many attempts. Locked for 15 minutes." });
            }

            await note.save();
            return res.status(400).json({ message: `Incorrect PIN. ${3 - note.failCount} attempts remaining.` });
        }

        // Reset counters on success
        note.failCount = 0;
        note.lockoutUntil = null;
        await note.save();

        res.json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// @desc    Forgot PIN
// @route   POST /api/notes/forgot-pin/:id
// @access  Private
const forgotPIN = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(20).toString('hex');

        // Hash token and set to resetPinToken field
        note.resetPinToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Set expire
        note.resetPinExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

        await note.save();

        // Create reset url
        const resetUrl = `${process.env.FRONTEND_URL}/reset-pin/${resetToken}`;

        const message = `You are receiving this email because you (or someone else) has requested the reset of a PIN for your note: "${note.title}". Please make a PUT request to: \n\n ${resetUrl}`;

        try {
            await sendEmail({
                email: req.user.email,
                subject: 'Note PIN Reset Token',
                message,
            });

            res.status(200).json({ message: 'Email sent' });
        } catch (error) {
            note.resetPinToken = undefined;
            note.resetPinExpires = undefined;

            await note.save();

            return res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset PIN
// @route   PUT /api/notes/reset-pin/:token
// @access  Public
const resetPIN = async (req, res) => {
    // Get hashed token
    const resetPinToken = crypto
        .createHash('sha256')
        .update(req.params.token)
        .digest('hex');

    try {
        const note = await Note.findOne({
            resetPinToken,
            resetPinExpires: { $gt: Date.now() },
        });

        if (!note) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        // Set new PIN
        note.pin = await bcrypt.hash(req.body.pin, 10);
        note.resetPinToken = undefined;
        note.resetPinExpires = undefined;
        note.failCount = 0;
        note.lockoutUntil = null;

        await note.save();

        res.status(200).json({ message: 'PIN reset successful' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Note History
// @route   GET /api/notes/:id/history
// @access  Private
const getNoteHistory = async (req, res) => {
    try {
        const history = await NoteHistory.find({ noteId: req.params.id, userId: req.user._id }).sort({ editedAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Restore Note Version
// @route   PUT /api/notes/:id/restore-version/:historyId
// @access  Private
const restoreNoteVersion = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        const historyItem = await NoteHistory.findById(req.params.historyId);

        if (!note || !historyItem) return res.status(404).json({ message: 'Note or version not found' });
        if (note.userId.toString() !== req.user._id.toString()) return res.status(401).json({ message: 'Not authorized' });

        // Save *current* state as a history item before overwriting? 
        // Yes, so we don't lose the "latest" state if we regret restoring.
        await NoteHistory.create({
            noteId: note._id,
            userId: req.user._id,
            title: note.title,
            content: note.content,
            tags: note.tags,
            editedAt: new Date(),
        });

        note.title = historyItem.title;
        note.content = historyItem.content;
        note.tags = historyItem.tags;

        await note.save();
        res.json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getNotes,
    createNote,
    updateNote,
    deleteNote,
    getTrashNotes,
    restoreNote,
    permanentDeleteNote,
    unlockNote,
    forgotPIN,
    resetPIN,
    emptyTrash,
    getArchivedNotes,
    getNoteHistory,
    restoreNoteVersion
};

