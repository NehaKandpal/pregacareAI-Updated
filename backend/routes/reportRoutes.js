const express = require('express');
const router = express.Router();
const { uploadReport, getReports, deleteReport } = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.route('/')
    .post(protect, upload.single('report'), uploadReport)
    .get(protect, getReports);

router.route('/:id').delete(protect, deleteReport);

module.exports = router;
