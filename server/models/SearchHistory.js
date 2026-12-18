const mongoose = require('mongoose');

module.exports = mongoose.model('SearchHistory', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filters: { type: mongoose.Schema.Types.Mixed, required: true },
  resultCount: { type: Number, required: true, min: 0 }
}, { timestamps: true }));
