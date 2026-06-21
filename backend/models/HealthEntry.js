const mongoose = require('mongoose');

const healthEntrySchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    bloodPressure: { type: String }, // e.g., '120/80'
    weight: { type: Number },
    bloodSugar: { type: Number },
    symptoms: { type: [String] },
    diet: { type: String },
    sleepPattern: { type: String },
    fetalMovement: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('HealthEntry', healthEntrySchema);
