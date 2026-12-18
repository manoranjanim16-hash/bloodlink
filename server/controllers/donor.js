const User = require('../models/User');
const Donation = require('../models/Donation');
const SearchHistory = require('../models/SearchHistory');
const { canDonate } = require('../utils/compatibility');
const { locationPattern } = require('../utils/location');

function normalized(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}
function sameLocation(field, value) {
  const pattern = locationPattern(value);
  return pattern ? { [field]: { $regex: pattern, $options: 'i' } } : {};
}
function eligibleFilter() {
  return {
    available: true,
    age: { $gte: 18, $lte: 65 },
    weight: { $gte: 45 },
    $or: [{ lastDonationDate: { $exists: false } }, { lastDonationDate: null }, { lastDonationDate: { $lte: new Date(Date.now() - 90 * 86400000) } }]
  };
}

exports.updateProfile = async (req, res) => {
  const allowed = ['bloodGroup', 'city', 'district', 'state', 'age', 'weight', 'available'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.available !== undefined && typeof updates.available !== 'boolean') return res.status(400).json({ message: 'Availability must be true or false' });
  for (const key of ['city', 'district', 'state']) {
    if (updates[key] !== undefined && (typeof updates[key] !== 'string' || updates[key].trim().length > 100)) return res.status(400).json({ message: `${key} must be a string no longer than 100 characters` });
  }
  if (updates.age !== undefined && (!Number.isFinite(Number(updates.age)) || Number(updates.age) < 18 || Number(updates.age) > 65)) return res.status(400).json({ message: 'Donor age must be 18 to 65' });
  if (updates.weight !== undefined && (!Number.isFinite(Number(updates.weight)) || Number(updates.weight) < 45)) return res.status(400).json({ message: 'Donor weight must be at least 45 kg' });
  if (updates.bloodGroup && !['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].includes(updates.bloodGroup)) return res.status(400).json({ message: 'Invalid blood group' });
  for (const key of ['city', 'district', 'state']) if (updates[key] !== undefined) updates[key] = normalized(updates[key]);
  if (updates.age !== undefined) updates.age = Number(updates.age);
  if (updates.weight !== undefined) updates.weight = Number(updates.weight);
  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
  if (user.role !== 'donor') { user.role = 'donor'; await user.save(); }
  res.json({ user });
};

exports.list = async (req, res) => {
  const filter = { role: 'donor' };
  for (const key of ['bloodGroup', 'city', 'district', 'state', 'availableOnly']) {
    if (req.query[key] !== undefined && typeof req.query[key] !== 'string') return res.status(400).json({ message: `Invalid ${key} filter` });
  }
  for (const key of ['city', 'district', 'state']) {
    if (req.query[key] && req.query[key].length > 100) return res.status(400).json({ message: `${key} filter must be no longer than 100 characters` });
  }
  if (req.query.availableOnly && !['true', 'false'].includes(req.query.availableOnly)) return res.status(400).json({ message: 'availableOnly must be true or false' });
  const bloodGroup = normalized(req.query.bloodGroup);
  if (bloodGroup) {
    const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    if (!groups.includes(bloodGroup)) return res.status(400).json({ message: 'Invalid blood group' });
    filter.bloodGroup = { $in: groups.filter(group => canDonate(group, bloodGroup)) };
  }
  Object.assign(filter, sameLocation('city', req.query.city), sameLocation('district', req.query.district), sameLocation('state', req.query.state));
  if (req.query.availableOnly === 'true') Object.assign(filter, eligibleFilter());
  const donors = await User.find(filter).select('name bloodGroup city district state phone lastDonationDate available age weight').limit(100);
  if (req.user) await SearchHistory.create({
    user: req.user._id,
    filters: { bloodGroup, city: normalized(req.query.city), district: normalized(req.query.district), state: normalized(req.query.state), availableOnly: req.query.availableOnly === 'true' },
    resultCount: donors.length
  });
  const results = donors.map(donor => {
    const result = donor.toObject();
    if (!req.user) delete result.phone;
    return result;
  });
  res.json(results);
};
