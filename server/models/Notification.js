const mongoose = require('mongoose');

module.exports = mongoose.model('Notification', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, maxlength: 300 },
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
  transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  read: { type: Boolean, default: false }
}, { timestamps: true }));
