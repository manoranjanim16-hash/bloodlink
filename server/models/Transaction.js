const mongoose = require('mongoose');

module.exports = mongoose.model('Transaction', new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true, index: true },
  bloodGroup: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
  units: { type: Number, required: true, min: 1, max: 10 },
  hospital: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'], default: 'Pending', index: true },
  notes: { type: String, trim: true, maxlength: 500, default: '' },
  donationRecorded: { type: Boolean, default: false }
}, { timestamps: true }));
