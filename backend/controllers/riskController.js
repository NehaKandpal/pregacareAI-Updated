const store = require('../config/store');
const { analyzeRisk } = require('../services/riskAnalyzer');

const analyzeLatestRisk = async (req, res) => {
    try {
        const entries = store.healthEntries.filter(e => e.user === req.user._id).sort((a, b) => new Date(b.date) - new Date(a.date));
        const latestEntry = entries.length > 0 ? entries[0] : null;
        
        const profile = store.profiles.find(p => p.user === req.user._id);

        const riskResult = await analyzeRisk(latestEntry, profile);

        const assessment = {
            _id: Date.now().toString(),
            user: req.user._id,
            date: new Date().toISOString(),
            riskLevel: riskResult.riskLevel,
            explanation: riskResult.explanation,
            recommendations: riskResult.recommendations,
            healthEntryRef: latestEntry ? latestEntry._id : null
        };
        store.risks.push(assessment);

        res.json(assessment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLatestRisk = async (req, res) => {
    try {
        const risks = store.risks.filter(r => r.user === req.user._id).sort((a, b) => new Date(b.date) - new Date(a.date));
        const assessment = risks.length > 0 ? risks[0] : { riskLevel: 'Low Risk', explanation: 'No data', recommendations: [] };
        res.json(assessment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { analyzeLatestRisk, getLatestRisk };
