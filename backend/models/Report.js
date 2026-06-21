const mongoose = require('mongoose');

const reportSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    date: { type: Date, default: Date.now },
    type: { type: String } // e.g., 'Blood Test', 'Ultrasound'
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
