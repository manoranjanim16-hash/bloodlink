const Transaction = require('../models/Transaction');
const Donation = require('../models/Donation');
const User = require('../models/User');
const Request = require('../models/Request');
const Notification = require('../models/Notification');

exports.list = async (req, res) => {
  const filter = { $or: [{ donor: req.user._id }, { recipient: req.user._id }] };
  if (req.query.as === 'donor') filter.$or = [{ donor: req.user._id }];
  if (req.query.as === 'requester') filter.$or = [{ recipient: req.user._id }];
  if (req.query.as && !['donor', 'requester'].includes(req.query.as)) return res.status(400).json({ message: 'Invalid transaction view' });
  if (['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.status && !['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(req.query.status)) return res.status(400).json({ message: 'Invalid transaction status filter' });
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from && Number.isNaN(Date.parse(req.query.from))) return res.status(400).json({ message: 'Invalid start date' });
    if (req.query.to && Number.isNaN(Date.parse(req.query.to))) return res.status(400).json({ message: 'Invalid end date' });
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) {
      const endDate = new Date(req.query.to);
      if (/^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) endDate.setHours(23, 59, 59, 999);
      filter.date.$lte = endDate;
    }
  }
  const transactions = await Transaction.find(filter).sort({ date: -1 }).populate('donor', 'name phone bloodGroup').populate('recipient', 'name').populate('request', 'patientName');
  res.json(transactions.map(item => {
    const value = item.toObject();
    if (value.status !== 'Confirmed' && value.status !== 'Completed') delete value.donor.phone;
    return value;
  }));
};

exports.updateStatus = async (req, res) => {
  const { status, notes } = req.body;
  if (!['Confirmed', 'Completed', 'Cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid transaction status' });
  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
  const isDonor = transaction.donor.equals(req.user._id);
  const isRecipient = transaction.recipient.equals(req.user._id);
  if (!isDonor && !isRecipient) return res.status(403).json({ message: 'You cannot access this transaction' });
  if ((status === 'Confirmed' && (!isRecipient || transaction.status !== 'Pending')) ||
      (status === 'Completed' && (!isRecipient || transaction.status !== 'Confirmed')) ||
      (status === 'Cancelled' && (!['Pending', 'Confirmed'].includes(transaction.status)))) {
    return res.status(400).json({ message: 'This status change is not allowed' });
  }
  if (status === 'Completed') {
    if (transaction.date > new Date()) return res.status(400).json({ message: 'Transaction date cannot be in the future' });
    const donor = await User.findById(transaction.donor);
    const latestDonation = await Donation.findOne({ donor: donor._id }).sort({ date: -1 });
    if (latestDonation && transaction.date - latestDonation.date < 90 * 86400000) return res.status(400).json({ message: 'Donor must wait 90 days between donations' });
    const request = await Request.findById(transaction.request);
    if (!request || transaction.units + request.fulfilledUnits > request.units) return res.status(409).json({ message: 'Request does not have enough unfulfilled units' });
    if (!transaction.donationRecorded) {
      await Donation.create({ donor: donor._id, date: transaction.date, place: transaction.hospital, units: transaction.units });
      donor.lastDonationDate = transaction.date;
      donor.available = false;
      await donor.save();
      request.fulfilledUnits += transaction.units;
      if (request.fulfilledUnits >= request.units) request.status = 'Closed';
      await request.save();
      transaction.donationRecorded = true;
    }
  }
  transaction.status = status;
  if (typeof notes === 'string') transaction.notes = notes.trim().slice(0, 500);
  await transaction.save();
  await Notification.create({ user: isDonor ? transaction.recipient : transaction.donor, message: `A blood transaction status changed to ${status}`, request: transaction.request, transaction: transaction._id });
  res.json(transaction);
};
