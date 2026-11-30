
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

// ========================================
// AUTHENTICATION ROUTES
// ========================================

// Register
router.post('/register', authController.registerUser);

// Login
router.post('/login', authController.loginUser);

// Verify OTP
router.post('/verify-otp', authController.verifyOTP);


// ========================================
// USER PROFILE ROUTES
// ========================================

// Get User Profile
router.get(
    '/profile',
    protect,
    authController.getUserProfile
);

// Update User Profile
router.put(
    '/profile',
    protect,
    authController.updateUserProfile
);

module.exports = router;
