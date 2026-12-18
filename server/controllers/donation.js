const Donation = require('../models/Donation');
const User = require('../models/User');

exports.create = async (req, res) => {
  const { date, place, units } = req.body;
  const donationDate = new Date(date);
  const count = Number(units);
  if (typeof date !== 'string' || Number.isNaN(donationDate.getTime()) || donationDate > new Date()) return res.status(400).json({ message: 'Donation date must be valid and cannot be in the future' });
  if (typeof place !== 'string' || !place.trim() || !Number.isInteger(count) || count < 1 || count > 10) return res.status(400).json({ message: 'Enter a place and a valid number of units' });
  const user = await User.findById(req.user._id);
  if (user.role !== 'donor' || !user.bloodGroup || !user.age || user.age < 18 || user.age > 65 || !user.weight || user.weight < 45) return res.status(400).json({ message: 'Complete an eligible donor profile before adding donations' });
  const latest = await Donation.findOne({ donor: user._id }).sort({ date: -1 });
  if (latest && donationDate - latest.date < 90 * 86400000) return res.status(400).json({ message: 'Donors must wait at least 90 days between donations' });
  const donation = await Donation.create({ donor: user._id, date: donationDate, place: place.trim(), units: count });
  user.lastDonationDate = donationDate;
  await user.save();
  res.status(201).json(donation);
};

exports.list = async (req, res) => res.json(await Donation.find({ donor: req.user._id }).sort({ date: -1 }));
