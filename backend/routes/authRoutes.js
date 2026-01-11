const express = require('express');
const {
    registerUser,
    authUser,
    getLoginHistory,
    updateUserProfile,
    updateUserPassword,
    forgotPassword,
    resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/history', protect, getLoginHistory);
router.put('/profile', protect, updateUserProfile);
router.put('/change-password', protect, updateUserPassword);


module.exports = router;
