const Notification = require('../models/Notification');

exports.list = async (req, res) => res.json(await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100));
exports.read = async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids.filter(id => typeof id === 'string') : null;
  if (ids) await Notification.updateMany({ user: req.user._id, _id: { $in: ids } }, { $set: { read: true } });
  else await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
  res.json({ message: 'Notifications marked as read' });
};
