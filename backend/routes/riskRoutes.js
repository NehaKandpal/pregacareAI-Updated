const express = require('express');
const router = express.Router();
const { analyzeLatestRisk, getLatestRisk } = require('../controllers/riskController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/analyze', protect, analyzeLatestRisk);
router.get('/latest', protect, getLatestRisk);

module.exports = router;
