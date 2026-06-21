const mongoose = require('mongoose');

const riskAssessmentSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    riskLevel: { type: String, enum: ['Low Risk', 'Medium Risk', 'High Risk'], required: true },
    explanation: { type: String },
    recommendations: { type: [String] },
    healthEntryRef: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthEntry' }
}, { timestamps: true });

module.exports = mongoose.model('RiskAssessment', riskAssessmentSchema);
