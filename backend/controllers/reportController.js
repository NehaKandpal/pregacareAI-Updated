const store = require('../config/store');
const fs = require('fs');

const uploadReport = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a file' });
        }
        
        const report = {
            _id: Date.now().toString(),
            user: req.user._id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: req.file.path,
            date: new Date().toISOString(),
            type: req.body.type || 'Other'
        };
        store.reports.push(report);

        res.status(201).json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getReports = async (req, res) => {
    try {
        const reports = store.reports.filter(r => r.user === req.user._id).sort((a, b) => new Date(b.date) - new Date(a.date));
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteReport = async (req, res) => {
    try {
        const index = store.reports.findIndex(r => r._id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: 'Report not found' });
        }
        const report = store.reports[index];
        if (report.user !== req.user._id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Delete file from filesystem
        if (fs.existsSync(report.path)) {
            fs.unlinkSync(report.path);
        }

        store.reports.splice(index, 1);
        res.json({ message: 'Report removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { uploadReport, getReports, deleteReport };
