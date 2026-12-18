const Request = require('../models/Request');
const User = require('../models/User');
const Donation = require('../models/Donation');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const { canDonate } = require('../utils/compatibility');
const { eligibleDonorIds } = require('./stats');

exports.create = async (req, res) => {
  const { patientName, bloodGroup, units, hospital, city, district, state } = req.body;
  const count = Number(units);
  if (![patientName, bloodGroup, hospital, city, district, state].every(value => typeof value === 'string' && value.trim()) ||
      !['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].includes(bloodGroup) || !Number.isInteger(count) || count < 1 || count > 20) {
    return res.status(400).json({ message: 'Complete all request fields with a valid blood group and units (1-20)' });
  }
  const request = await Request.create({ requester: req.user._id, patientName: patientName.trim(), bloodGroup, units: count, hospital: hospital.trim(), city: city.trim(), district: district.trim(), state: state.trim() });
  const donorIds = await eligibleDonorIds(bloodGroup, district, state);
  if (donorIds.length) await Notification.insertMany(donorIds.map(user => ({ user: user._id, message: `Urgent ${bloodGroup} blood request at ${request.hospital}`, request: request._id })));
  res.status(201).json(request);
};

exports.list = async (req, res) => {
  const filter = req.query.urgent === 'true' ? { status: 'Open' } : {};
  const requests = await Request.find(filter).sort({ createdAt: -1 }).limit(req.query.urgent === 'true' ? 4 : 100)
    .populate('requester', 'name');
  res.json(requests.map(request => {
    const item = request.toObject();
    if (!req.user) item.requester = item.requester ? { name: item.requester.name } : null;
    return item;
  }));
};

exports.respond = async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.status !== 'Open' || request.requester.equals(req.user._id)) return res.status(400).json({ message: 'This request is not available for a response' });
  const donor = await User.findById(req.user._id);
  if (donor.role !== 'donor' || !donor.bloodGroup || !canDonate(donor.bloodGroup, request.bloodGroup)) return res.status(403).json({ message: 'Your donor profile is not compatible with this request' });
  const latestDonation = await Donation.findOne({ donor: donor._id }).sort({ date: -1 });
  if (!donor.available || !donor.age || donor.age < 18 || donor.age > 65 || !donor.weight || donor.weight < 45 ||
      (latestDonation && Date.now() - latestDonation.date.getTime() < 90 * 86400000)) {
    return res.status(403).json({ message: 'Your donor profile is not currently eligible or available' });
  }
  const transactions = await Transaction.find({ request: request._id, status: { $ne: 'Cancelled' } });
  const reserved = transactions.reduce((sum, item) => sum + item.units, 0);
  const remaining = request.units - request.fulfilledUnits - reserved;
  if (remaining <= 0) return res.status(409).json({ message: 'All requested units already have a donor' });
  const requestedUnits = req.body.units === undefined ? 1 : Number(req.body.units);
  if (!Number.isInteger(requestedUnits) || requestedUnits < 1 || requestedUnits > 10) return res.status(400).json({ message: 'Units must be a whole number between 1 and 10' });
  const count = Math.min(requestedUnits, remaining);
  const transaction = await Transaction.create({ donor: donor._id, recipient: request.requester, request: request._id, bloodGroup: donor.bloodGroup, units: count, hospital: request.hospital, city: request.city });
  await Notification.create({ user: request.requester, message: `${donor.name} offered to help with your request`, request: request._id, transaction: transaction._id });
  res.status(201).json(transaction);
};

exports.close = async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (!request.requester.equals(req.user._id)) return res.status(403).json({ message: 'Only the requester can close this request' });
  request.status = 'Closed';
  await request.save();
  res.json(request);
};
