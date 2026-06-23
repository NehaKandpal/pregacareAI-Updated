const store = require('../config/store');

const getInsights = async (req, res) => {
    try {
        const entries = store.healthEntries.filter(e => e.user === req.user._id).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-30);
        const risks = store.risks.filter(r => r.user === req.user._id).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-30);

        const bpTrend = entries.map(e => {
            if(!e.bloodPressure) return null;
            const [sys, dia] = e.bloodPressure.split('/');
            return { date: e.date, sys: Number(sys), dia: Number(dia) };
        }).filter(Boolean);

        const weightTrend = entries.map(e => ({ date: e.date, weight: e.weight })).filter(e => e.weight);
        const sugarTrend = entries.map(e => ({ date: e.date, bloodSugar: e.bloodSugar })).filter(e => e.bloodSugar);
        const tempTrend = entries.map(e => ({ date: e.date, bodyTemp: e.bodyTemp })).filter(e => e.bodyTemp);
        const bmiTrend = entries.map(e => ({ date: e.date, bmi: e.bmi })).filter(e => e.bmi);
        const heartRateTrend = entries.map(e => ({ date: e.date, heartRate: e.heartRate })).filter(e => e.heartRate);
        
        const riskTrend = risks.map(r => ({
            date: r.date,
            riskLevel: r.riskLevel === 'Low Risk' ? 1 : (r.riskLevel === 'Medium Risk' ? 2 : 3)
        }));

        res.json({ bpTrend, weightTrend, sugarTrend, tempTrend, bmiTrend, heartRateTrend, riskTrend });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getInsights };
