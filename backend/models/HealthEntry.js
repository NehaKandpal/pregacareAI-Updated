const mongoose = require('mongoose');

const healthEntrySchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    bloodPressure: { type: String }, // e.g., '120/80'
    weight: { type: Number },
    bloodSugar: { type: Number },
    bodyTemp: { type: Number }, // °F
    bmi: { type: Number },
    heartRate: { type: Number },
    previousComplications: { type: Number, default: 0 }, // 0 or 1
    preexistingDiabetes: { type: Number, default: 0 }, // 0 or 1
    gestationalDiabetes: { type: Number, default: 0 }, // 0 or 1
    mentalHealth: { type: Number, default: 0 }, // 0 or 1
    symptoms: { type: [String] },
    diet: { type: String },
    sleepPattern: { type: String },
    fetalMovement: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('HealthEntry', healthEntrySchema);
