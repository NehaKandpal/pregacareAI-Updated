const express = require('express');
const router = express.Router();
const { createEntry, getEntries, getLatestEntry } = require('../controllers/healthController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').post(protect, createEntry).get(protect, getEntries);
router.get('/latest', protect, getLatestEntry);

module.exports = router;
