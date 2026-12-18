const mongoose = require('mongoose');

module.exports = mongoose.model('LoginHistory', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  email: { type: String, lowercase: true, trim: true },
  success: { type: Boolean, required: true },
  ipAddress: { type: String, maxlength: 100 },
  browser: { type: String, maxlength: 300 }
}, { timestamps: true }));
