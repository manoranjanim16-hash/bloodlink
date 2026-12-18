const mongoose = require('mongoose');

module.exports = mongoose.model('Donation', new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, required: true },
  place: { type: String, required: true, trim: true, maxlength: 200 },
  units: { type: Number, required: true, min: 1, max: 10 }
}, { timestamps: true }));
