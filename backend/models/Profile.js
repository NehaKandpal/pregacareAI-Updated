const mongoose = require('mongoose');

const profileSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    age: { type: Number },
    pregnancyStage: { type: String }, // e.g., '1st Trimester'
    expectedDueDate: { type: Date },
    medicalHistory: { type: String },
    lifestyleDetails: { type: String },
    emergencyContact: {
        name: { type: String },
        phone: { type: String },
        relation: { type: String }
    },
    notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
