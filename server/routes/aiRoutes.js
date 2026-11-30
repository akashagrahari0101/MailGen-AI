
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const aiController = require('../controllers/aiController');

// Generate cold email
router.post(
    '/generate-email',
    protect,
    aiController.generateEmail
);

// Get user's email history
router.get(
    '/history',
    protect,
    aiController.getHistory
);

// Delete a campaign
router.delete(
    '/history/:id',
    protect,
    aiController.deleteHistory
);

module.exports = router;
