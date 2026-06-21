const express = require('express');
const router = express.Router();
const { getProfile, upsertProfile } = require('../controllers/profileController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getProfile).post(protect, upsertProfile).put(protect, upsertProfile);

module.exports = router;
