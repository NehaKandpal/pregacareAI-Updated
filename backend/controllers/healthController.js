const store = require('../config/store');
const { analyzeRisk } = require('../services/riskAnalyzer');

const createEntry = async (req, res) => {
    try {
        const entry = { ...req.body, user: req.user._id, _id: Date.now().toString(), date: new Date().toISOString() };
        store.healthEntries.push(entry);
        
        // Trigger auto risk assessment on new health entry
        const profile = store.profiles.find(p => p.user === req.user._id);
        const riskResult = await analyzeRisk(entry, profile);
        const assessment = {
            _id: Date.now().toString() + "risk",
            user: req.user._id,
            date: new Date().toISOString(),
            riskLevel: riskResult.riskLevel,
            explanation: riskResult.explanation,
            recommendations: riskResult.recommendations,
            healthEntryRef: entry._id
        };
        store.risks.push(assessment);

        res.status(201).json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getEntries = async (req, res) => {
    try {
        const entries = store.healthEntries.filter(e => e.user === req.user._id).sort((a, b) => new Date(b.date) - new Date(a.date));
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLatestEntry = async (req, res) => {
    try {
        const entries = store.healthEntries.filter(e => e.user === req.user._id).sort((a, b) => new Date(b.date) - new Date(a.date));
        res.json(entries.length > 0 ? entries[0] : {});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createEntry, getEntries, getLatestEntry };
