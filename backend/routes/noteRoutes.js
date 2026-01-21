const express = require('express');
const {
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
} = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, getNotes).post(protect, createNote);
router.route('/trash').get(protect, getTrashNotes).delete(protect, emptyTrash);
router.get('/archive', protect, getArchivedNotes);
router.put('/restore/:id', protect, restoreNote);
router.delete('/permanent/:id', protect, permanentDeleteNote);
router.post('/unlock/:id', protect, unlockNote);
router.post('/forgot-pin/:id', protect, forgotPIN);
router.put('/reset-pin/:token', resetPIN);
router.get('/:id/history', protect, getNoteHistory);
router.put('/:id/restore-version/:historyId', protect, restoreNoteVersion);
router.route('/:id').put(protect, updateNote).delete(protect, deleteNote);


module.exports = router;
