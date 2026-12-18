const mongoose = require('mongoose');

module.exports = mongoose.model('Request', new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  patientName: { type: String, required: true, trim: true, maxlength: 100 },
  bloodGroup: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
  units: { type: Number, required: true, min: 1, max: 20 },
  fulfilledUnits: { type: Number, default: 0, min: 0 },
  hospital: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, enum: ['Open', 'Closed'], default: 'Open', index: true }
}, { timestamps: true }));
