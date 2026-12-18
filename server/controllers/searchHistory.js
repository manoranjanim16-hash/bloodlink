const SearchHistory = require('../models/SearchHistory');

exports.list = async (req, res) => res.json(await SearchHistory.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100));
exports.remove = async (req, res) => {
  const result = await SearchHistory.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!result.deletedCount) return res.status(404).json({ message: 'Search not found' });
  res.json({ message: 'Search deleted' });
};
exports.clear = async (req, res) => {
  await SearchHistory.deleteMany({ user: req.user._id });
  res.json({ message: 'Search history cleared' });
};
