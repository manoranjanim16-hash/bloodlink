const User = require('../models/User');
const Donation = require('../models/Donation');
const Request = require('../models/Request');
const { canDonate } = require('../utils/compatibility');
const { locationPattern } = require('../utils/location');

exports.get = async (req, res) => {
  const [registeredDonors, successfulDonations, openRequests, donated] = await Promise.all([
    User.countDocuments({ role: 'donor' }),
    Donation.countDocuments(),
    Request.countDocuments({ status: 'Open' }),
    Donation.aggregate([{ $group: { _id: null, units: { $sum: '$units' } } }])
  ]);
  res.json({ registeredDonors, successfulDonations, openRequests, unitsDonated: donated[0]?.units || 0 });
};

exports.eligibleDonorIds = async (bloodGroup, district, state) => {
  const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const eligible = {
    role: 'donor',
    available: true,
    age: { $gte: 18, $lte: 65 },
    weight: { $gte: 45 },
    bloodGroup: { $in: groups.filter(group => canDonate(group, bloodGroup)) },
    district: { $regex: locationPattern(district), $options: 'i' },
    state: { $regex: locationPattern(state), $options: 'i' },
    $or: [{ lastDonationDate: { $exists: false } }, { lastDonationDate: null }, { lastDonationDate: { $lte: new Date(Date.now() - 90 * 86400000) } }]
  };
  return User.find(eligible).select('_id');
};
