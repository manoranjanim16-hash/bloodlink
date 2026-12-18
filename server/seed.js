require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Donation = require('./models/Donation');
const Request = require('./models/Request');
const Transaction = require('./models/Transaction');
const SearchHistory = require('./models/SearchHistory');
const LoginHistory = require('./models/LoginHistory');
const Notification = require('./models/Notification');
const { canDonate } = require('./utils/compatibility');
const { firstNames, lastNames, places, hospitals } = require('./seed-data');

const DAY = 24 * 60 * 60 * 1000;
const PASSWORD = 'Donor@1234';
const SAMPLE_EMAIL = /@sample\.bloodlink$/i;
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const TARGETS = {
  users: 300,
  donations: 700,
  requests: 60,
  transactions: 150,
  searchHistory: 800,
  loginHistory: 1500,
  notifications: 400
};

let seed = 0x6b6c696e;
function random() {
  seed += 0x6d2b79f5;
  let value = seed;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}
function integer(min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
function choose(items) {
  return items[Math.floor(random() * items.length)];
}
function shuffle(items) {
  const result = items.slice();
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}
function agoDays(reference, days, timeOffset = 0) {
  return new Date(reference.getTime() - days * DAY + timeOffset);
}
function randomTimeOffset(reference, days) {
  const maximum = days === 0 ? Math.max(0, Date.now() - reference.getTime()) : DAY - 1;
  return integer(0, Math.floor(maximum));
}
function makeLocation(place, town) {
  return { state: place.state, district: place.district, city: town };
}
function randomLocation(place) {
  return makeLocation(place, choose(place.towns));
}
function locationSlots() {
  const slots = [];
  const primary = {
    Chennai: places.find(place => place.district === 'Chennai'),
    Cuddalore: places.find(place => place.district === 'Cuddalore'),
    Coimbatore: places.find(place => place.district === 'Coimbatore')
  };
  for (let index = 0; index < 40; index += 1) slots.push(randomLocation(primary.Chennai));
  for (let index = 0; index < 30; index += 1) slots.push(randomLocation(primary.Cuddalore));
  for (let index = 0; index < 25; index += 1) slots.push(randomLocation(primary.Coimbatore));

  const remainingPlaces = places.filter(place => !Object.values(primary).includes(place));
  for (const place of remainingPlaces) {
    slots.push(makeLocation(place, place.towns[0]), makeLocation(place, place.towns[1]));
  }
  const madurai = places.find(place => place.district === 'Madurai');
  slots.push(makeLocation(madurai, madurai.towns[2]), makeLocation(madurai, madurai.towns[3]));

  const randomPlaces = places.filter(place => !Object.values(primary).includes(place));
  while (slots.length < TARGETS.users) slots.push(randomLocation(choose(randomPlaces)));
  return slots;
}
function takeLocation(slots, district) {
  const index = slots.findIndex(location => location.district === district);
  if (index < 0) throw new Error(`Not enough sample locations for ${district}`);
  return slots.splice(index, 1)[0];
}
function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
}
function fakeIp() {
  return `192.168.${integer(0, 255)}.${integer(1, 254)}`;
}
async function batchInsert(Model, documents, size, label) {
  for (let index = 0; index < documents.length; index += size) {
    console.log(`  ${label}: ${Math.min(index + size, documents.length)}/${documents.length}`);
    await Model.insertMany(documents.slice(index, index + size));
  }
}

function buildDonorPlans() {
  const slots = locationSlots();
  const plans = [];
  const negativeGroups = ['O-', 'B-', 'A-', 'AB-'];
  for (const bloodGroup of negativeGroups) {
    for (const district of ['Chennai', 'Chennai', 'Coimbatore', 'Coimbatore', 'Madurai']) {
      plans.push({ bloodGroup, location: takeLocation(slots, district), guaranteedNegative: true });
    }
  }

  const cuddaloreAplus = [];
  for (let index = 0; index < 15; index += 1) {
    const plan = { bloodGroup: 'A+', location: takeLocation(slots, 'Cuddalore'), guaranteedCuddalore: true };
    if (index === 0) plan.location.city = 'Cuddalore';
    plans.push(plan);
    cuddaloreAplus.push(plan);
  }
  cuddaloreAplus[0].demo = true;

  const remainingGroups = [
    ...Array(47).fill('A+'),
    ...Array(104).fill('O+'),
    ...Array(90).fill('B+'),
    ...Array(24).fill('AB+')
  ];
  const remainingSlots = shuffle(slots);
  for (const [index, bloodGroup] of shuffle(remainingGroups).entries()) {
    plans.push({ bloodGroup, location: remainingSlots[index] });
  }

  const demo = plans.find(plan => plan.demo);
  demo.firstName = 'Kaviya';
  demo.lastName = 'Raj';
  demo.gender = 'female';

  const otherCountSlots = shuffle([
    ...Array(20).fill(0),
    ...Array(60).fill(1),
    ...Array(130).fill(2),
    ...Array(65).fill(3),
    ...Array(20).fill(4),
    ...Array(4).fill(5)
  ]);
  const otherPlans = shuffle(plans.filter(plan => plan !== demo));
  for (let index = 0; index < otherPlans.length; index += 1) otherPlans[index].baseDonationCount = otherCountSlots[index];
  demo.baseDonationCount = 5;

  const recentCandidates = shuffle(plans.filter(plan =>
    plan.baseDonationCount > 0 && !plan.demo && !plan.guaranteedNegative && !plan.guaranteedCuddalore
  ));
  for (const plan of recentCandidates.slice(0, 25)) plan.recentDonation = true;

  for (const plan of plans) {
    if (!plan.firstName) {
      plan.gender = random() < 0.52 ? 'female' : 'male';
      plan.firstName = choose(firstNames[plan.gender]);
      plan.lastName = choose(lastNames);
    }
    plan.age = integer(18, 60);
    plan.weight = integer(45, 95);
  }

  const mustBeAvailable = new Set([
    ...plans.filter(plan => plan.guaranteedNegative),
    ...cuddaloreAplus.slice(0, 12),
    ...recentCandidates.slice(0, 20)
  ]);
  const mustBeUnavailable = new Set(recentCandidates.slice(20, 25));
  const availableSet = new Set(mustBeAvailable);
  const remainingAvailable = shuffle(plans.filter(plan => !mustBeAvailable.has(plan) && !mustBeUnavailable.has(plan)));
  const needed = 210 - availableSet.size;
  if (needed < 0 || needed > remainingAvailable.length) throw new Error('Unable to apply the 70% donor availability mix');
  for (const plan of remainingAvailable.slice(0, needed)) availableSet.add(plan);
  for (const plan of plans) plan.available = availableSet.has(plan);

  return { plans, demo, cuddaloreAplus };
}

function createUserDocuments(plans, passwordHash) {
  return plans.map((plan, index) => {
    const firstName = plan.firstName;
    const lastName = plan.lastName;
    const email = plan.demo
      ? 'kaviya.raj@sample.bloodlink'
      : `${slug(firstName)}.${slug(lastName)}.${index + 1}@sample.bloodlink`;
    plan.email = email;
    plan.userId = new mongoose.Types.ObjectId();
    plan.phone = `000000${String(index + 1).padStart(4, '0')}`;
    return {
      _id: plan.userId,
      name: `${firstName} ${lastName}`,
      email,
      phone: plan.phone,
      password: passwordHash,
      role: 'donor',
      bloodGroup: plan.bloodGroup,
      city: plan.location.city,
      district: plan.location.district,
      state: plan.location.state,
      age: plan.age,
      weight: plan.weight,
      available: plan.available,
      failedLoginAttempts: 0
    };
  });
}

function hospitalFor(location) {
  return `${choose(hospitals)}, ${location.city}`;
}
function requestLocation(preferredDistrict) {
  const place = preferredDistrict
    ? places.find(item => item.district === preferredDistrict)
    : choose(places);
  return randomLocation(place);
}
function makeRequest(plans, fields, reference) {
  const location = fields.location;
  const createdAt = agoDays(reference, fields.ageDays, randomTimeOffset(reference, fields.ageDays));
  const nameParts = `${choose(firstNames.female.concat(firstNames.male))} ${choose(lastNames)}`.slice(0, 100);
  return {
    _id: new mongoose.Types.ObjectId(),
    requester: choose(plans).userId,
    patientName: nameParts,
    bloodGroup: fields.bloodGroup,
    units: fields.units,
    fulfilledUnits: fields.fulfilledUnits,
    hospital: hospitalFor(location),
    city: location.city,
    district: location.district,
    state: location.state,
    status: fields.status,
    createdAt,
    updatedAt: createdAt
  };
}
function buildRequestDocuments(plans, reference) {
  const fulfilledGroups = shuffle([
    ...Array(10).fill('A+'),
    ...Array(5).fill('B+'),
    ...Array(5).fill('AB+'),
    ...Array(5).fill('O+')
  ]);
  const documents = [];
  for (let index = 0; index < 25; index += 1) {
    const units = index < 20 ? 3 : 4;
    documents.push(makeRequest(plans, {
      status: 'Closed',
      units,
      fulfilledUnits: units,
      bloodGroup: fulfilledGroups[index],
      ageDays: integer(160, 180),
      location: requestLocation()
    }, reference));
  }
  for (let index = 0; index < 25; index += 1) {
    documents.push(makeRequest(plans, {
      status: 'Open',
      units: integer(3, 5),
      fulfilledUnits: 0,
      bloodGroup: choose(BLOOD_GROUPS),
      ageDays: integer(0, 150),
      location: requestLocation(index < 3 ? 'Cuddalore' : undefined)
    }, reference));
  }
  for (let index = 0; index < 10; index += 1) {
    documents.push(makeRequest(plans, {
      status: 'Closed',
      units: integer(1, 5),
      fulfilledUnits: 0,
      bloodGroup: choose(BLOOD_GROUPS),
      ageDays: integer(0, 180),
      location: requestLocation()
    }, reference));
  }
  return documents;
}

function createBaseDonations(plans, reference) {
  const documents = [];
  const newestByDonor = new Map();

  for (const plan of plans) {
    const count = plan.baseDonationCount;
    if (!count) continue;
    let latestAge;
    if (plan.demo) latestAge = 150;
    else if (plan.recentDonation) latestAge = integer(5, 85);
    else latestAge = integer(260, Math.min(900, 1095 - (count - 1) * 100));
    for (let index = 0; index < count; index += 1) {
      const date = agoDays(reference, latestAge + index * 100, integer(0, 2 * 60 * 60 * 1000));
      const place = hospitalFor(plan.location);
      documents.push({
        donor: plan.userId,
        date,
        place,
        units: random() < 0.08 ? 2 : 1
      });
      if (!newestByDonor.has(String(plan.userId)) || date > newestByDonor.get(String(plan.userId))) {
        newestByDonor.set(String(plan.userId), date);
      }
    }
  }
  return { documents, newestByDonor };
}

function compatibleDonors(plans, recipientGroup, usedIds, requireEligible) {
  return plans.filter(plan =>
    canDonate(plan.bloodGroup, recipientGroup) &&
    !usedIds.has(String(plan.userId)) &&
    (!requireEligible || (plan.available && !plan.recentDonation && !plan.demo && plan.baseDonationCount > 0))
  );
}
function createTransaction(donor, request, status, date, notes = '') {
  return {
    _id: new mongoose.Types.ObjectId(),
    donor: donor.userId,
    recipient: request.requester,
    request: request._id,
    bloodGroup: donor.bloodGroup,
    units: 1,
    hospital: request.hospital,
    city: request.city,
    date,
    status,
    notes,
    donationRecorded: status === 'Completed'
  };
}
function buildTransactions(plans, requests, reference, newestByDonor) {
  const completedRequests = requests.filter(request => request.fulfilledUnits > 0).sort((left, right) => {
    const compatibilityCount = group => plans.filter(plan => canDonate(plan.bloodGroup, group)).length;
    return compatibilityCount(left.bloodGroup) - compatibilityCount(right.bloodGroup);
  });
  const openRequests = requests.filter(request => request.status === 'Open');
  const unfulfilledRequests = requests.filter(request => request.status === 'Closed' && request.fulfilledUnits === 0);
  const transactions = [];
  const completedDonors = new Set();
  const completionDonations = [];

  for (const request of completedRequests) {
    for (let index = 0; index < request.units; index += 1) {
      const candidates = compatibleDonors(plans, request.bloodGroup, completedDonors, true)
        .filter(plan => !plan.userId.equals(request.requester));
      if (!candidates.length) throw new Error(`No compatible sample donor available for completed request ${request._id}`);
      const donor = choose(candidates);
      completedDonors.add(String(donor.userId));
      const donationDate = agoDays(reference, integer(100, 155), integer(0, 2 * 60 * 60 * 1000));
      const transaction = createTransaction(donor, request, 'Completed', donationDate, 'Sample completed transaction.');
      transactions.push(transaction);
      completionDonations.push({
        donor: donor.userId,
        date: donationDate,
        place: request.hospital,
        units: 1
      });
      newestByDonor.set(String(donor.userId), donationDate);
    }
  }
  if (transactions.length !== 80) throw new Error(`Expected 80 completed transactions, generated ${transactions.length}`);

  const remainingStatuses = shuffle([
    ...Array(30).fill('Pending'),
    ...Array(25).fill('Confirmed'),
    ...Array(15).fill('Cancelled')
  ]);
  let activeIndex = 0;
  let cancelledIndex = 0;
  for (const status of remainingStatuses) {
    const request = status === 'Cancelled'
      ? unfulfilledRequests[cancelledIndex++ % unfulfilledRequests.length]
      : openRequests[activeIndex++ % openRequests.length];
    const eligible = status !== 'Cancelled';
    const candidates = compatibleDonors(plans, request.bloodGroup, new Set(), eligible)
      .filter(plan => !plan.userId.equals(request.requester));
    const donor = candidates.length
      ? choose(candidates)
      : choose(plans.filter(plan => canDonate(plan.bloodGroup, request.bloodGroup) && !plan.userId.equals(request.requester)));
    const requestAge = Math.floor((reference.getTime() - request.createdAt.getTime()) / DAY);
    const transactionDate = agoDays(reference, integer(0, Math.max(0, requestAge - 1)));
    transactions.push(createTransaction(donor, request, status, transactionDate, `Sample ${status.toLowerCase()} transaction.`));
  }
  if (transactions.length !== TARGETS.transactions) throw new Error(`Expected ${TARGETS.transactions} transactions, generated ${transactions.length}`);
  return { transactions, completionDonations, completedDonors };
}

function createSearchHistory(plans, reference) {
  const users = shuffle(plans.filter(plan => !plan.demo)).slice(0, 39);
  const recipients = [plans.find(plan => plan.demo), ...users];
  const documents = [];
  for (let userIndex = 0; userIndex < recipients.length; userIndex += 1) {
    const plan = recipients[userIndex];
    const count = plan.demo ? 3 : userIndex <= 17 ? 21 : 20;
    for (let index = 0; index < count; index += 1) {
      const location = choose(places);
      const filters = {
        bloodGroup: random() < 0.15 ? '' : choose(BLOOD_GROUPS),
        city: random() < 0.2 ? '' : choose(location.towns),
        district: random() < 0.1 ? '' : location.district,
        state: random() < 0.1 ? '' : location.state,
        availableOnly: random() < 0.5
      };
      const age = integer(0, 59);
      const createdAt = agoDays(reference, age, randomTimeOffset(reference, age));
      documents.push({
        user: plan.userId,
        filters,
        resultCount: integer(0, 75),
        createdAt,
        updatedAt: createdAt
      });
    }
  }
  if (documents.length !== TARGETS.searchHistory) throw new Error(`Expected 800 search histories, generated ${documents.length}`);
  return documents;
}

function createLoginHistory(plans, reference) {
  const demo = plans.find(plan => plan.demo);
  const lockedPatternUsers = plans.filter(plan => !plan.demo).slice(20, 23);
  const documents = [];
  for (let index = 0; index < 5; index += 1) {
    const age = integer(1, 59);
    const createdAt = agoDays(reference, age, randomTimeOffset(reference, age));
    documents.push({
      user: demo.userId,
      email: demo.email,
      success: true,
      ipAddress: fakeIp(),
      browser: choose(['Chrome on Windows', 'Safari on iPhone', 'Firefox on Mac']),
      createdAt,
      updatedAt: createdAt
    });
  }
  for (const plan of lockedPatternUsers) {
    const first = agoDays(reference, 1, integer(0, DAY - 5 * 60 * 1000));
    for (let index = 0; index < 5; index += 1) {
      const createdAt = new Date(first.getTime() + index * 60 * 1000);
      documents.push({
        user: plan.userId,
        email: plan.email,
        success: false,
        ipAddress: fakeIp(),
        browser: choose(['Chrome on Windows', 'Edge on Windows', 'Chrome on Android']),
        createdAt,
        updatedAt: createdAt
      });
    }
  }

  const remainingStatuses = shuffle([
    ...Array(1345).fill(true),
    ...Array(135).fill(false)
  ]);
  const otherUsers = plans.filter(plan => !lockedPatternUsers.includes(plan));
  for (const success of remainingStatuses) {
    const plan = choose(otherUsers);
    const age = integer(0, 59);
    const createdAt = agoDays(reference, age, randomTimeOffset(reference, age));
    documents.push({
      user: plan.userId,
      email: plan.email,
      success,
      ipAddress: fakeIp(),
      browser: choose([
        'Chrome on Windows',
        'Edge on Windows',
        'Firefox on Windows',
        'Safari on iPhone',
        'Chrome on Android',
        'Safari on Mac'
      ]),
      createdAt,
      updatedAt: createdAt
    });
  }
  if (documents.length !== TARGETS.loginHistory) throw new Error(`Expected 1500 login histories, generated ${documents.length}`);
  return documents;
}

function createNotifications(plans, requests, transactions, reference) {
  const demo = plans.find(plan => plan.demo);
  const demoNotifications = Array.from({ length: 4 }, () => {
    const request = choose(requests);
    const age = integer(0, 59);
    const createdAt = agoDays(reference, age, randomTimeOffset(reference, age));
    return {
      user: demo.userId,
      message: `Sample urgent ${request.bloodGroup} blood request near ${request.city}.`,
      request: request._id,
      read: random() < 0.7,
      createdAt,
      updatedAt: createdAt
    };
  });
  const documents = demoNotifications.slice();
  const others = plans.filter(plan => !plan.demo);
  for (let index = 0; index < 396; index += 1) {
    const category = index % 3;
    const transaction = choose(transactions);
    const request = category === 2 ? requests.find(item => item._id.equals(transaction.request)) : choose(requests);
    const message = category === 0
      ? `Urgent ${request.bloodGroup} blood request posted at ${request.hospital}.`
      : category === 1
        ? `A donor may be able to help with the ${request.bloodGroup} request in ${request.city}.`
        : `Sample transaction status update: ${transaction.status}.`;
    const age = integer(0, 59);
    const createdAt = agoDays(reference, age, randomTimeOffset(reference, age));
    documents.push({
      user: choose(others).userId,
      message,
      request: request._id,
      ...(category === 2 ? { transaction: transaction._id } : {}),
      read: random() < 0.7,
      createdAt,
      updatedAt: createdAt
    });
  }
  if (documents.length !== TARGETS.notifications) throw new Error(`Expected 400 notifications, generated ${documents.length}`);
  return documents;
}

async function removePreviousSampleData() {
  const sampleUsers = await User.find({ email: { $regex: SAMPLE_EMAIL } }).select('_id');
  const userIds = sampleUsers.map(user => user._id);
  const requestIds = userIds.length
    ? await Request.distinct('_id', { requester: { $in: userIds } })
    : [];
  const linkedTransactions = userIds.length || requestIds.length
    ? await Transaction.distinct('_id', {
      $or: [
        ...(userIds.length ? [{ donor: { $in: userIds } }, { recipient: { $in: userIds } }] : []),
        ...(requestIds.length ? [{ request: { $in: requestIds } }] : [])
      ]
    })
    : [];
  const notificationFilters = [
    ...(userIds.length ? [{ user: { $in: userIds } }] : []),
    ...(requestIds.length ? [{ request: { $in: requestIds } }] : []),
    ...(linkedTransactions.length ? [{ transaction: { $in: linkedTransactions } }] : [])
  ];
  const loginFilters = [
    ...(userIds.length ? [{ user: { $in: userIds } }] : []),
    { email: { $regex: SAMPLE_EMAIL } }
  ];

  if (notificationFilters.length) await Notification.deleteMany({ $or: notificationFilters });
  if (userIds.length) {
    await SearchHistory.deleteMany({ user: { $in: userIds } });
    await LoginHistory.deleteMany({ $or: loginFilters });
    await Donation.deleteMany({ donor: { $in: userIds } });
  } else {
    await LoginHistory.deleteMany({ email: { $regex: SAMPLE_EMAIL } });
  }
  if (linkedTransactions.length) await Transaction.deleteMany({ _id: { $in: linkedTransactions } });
  if (requestIds.length) await Request.deleteMany({ _id: { $in: requestIds } });
  if (userIds.length) await User.deleteMany({ _id: { $in: userIds } });
  console.log(`Removed prior sample accounts and linked records for ${userIds.length} sample user(s).`);
}

function verifyGuaranteedData(plans, donations, requests, notifications, searches, logins) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 90 * DAY);
  const isEligible = plan => plan.available && plan.age >= 18 && plan.age <= 65 && plan.weight >= 45 &&
    (!plan.lastDonationDate || plan.lastDonationDate <= cutoff);
  const cuddaloreAplus = plans.filter(plan =>
    plan.bloodGroup === 'A+' && plan.location.district === 'Cuddalore' &&
    plan.location.state === 'Tamil Nadu' && isEligible(plan)
  );
  if (cuddaloreAplus.length < 12) throw new Error(`Guaranteed eligible Cuddalore A+ donors missing: ${cuddaloreAplus.length}/12`);
  for (const group of ['O-', 'B-', 'A-', 'AB-']) {
    const count = plans.filter(plan =>
      plan.bloodGroup === group &&
      ['Chennai', 'Coimbatore', 'Madurai'].includes(plan.location.district) &&
      isEligible(plan)
    ).length;
    if (count < 5) throw new Error(`Guaranteed ${group} donors missing: ${count}/5`);
  }
  const recentAvailable = plans.filter(plan => plan.available && plan.lastDonationDate && plan.lastDonationDate > cutoff).length;
  if (recentAvailable < 10) throw new Error(`Guaranteed recently donated available donors missing: ${recentAvailable}/10`);
  const openCuddalore = requests.filter(request =>
    request.status === 'Open' && request.district === 'Cuddalore' && request.state === 'Tamil Nadu'
  ).length;
  if (openCuddalore < 3) throw new Error(`Guaranteed open Cuddalore requests missing: ${openCuddalore}/3`);

  const demo = plans.find(plan => plan.demo);
  const demoDonations = donations.filter(donation => donation.donor.equals(demo.userId)).length;
  const demoNotifications = notifications.filter(notification => notification.user.equals(demo.userId)).length;
  const demoSearches = searches.filter(search => search.user.equals(demo.userId)).length;
  const demoLogins = logins.filter(login => login.user.equals(demo.userId)).length;
  if (demoDonations !== 5 || demoNotifications !== 4 || demoSearches !== 3 || demoLogins < 3) {
    throw new Error(`Demo account data mismatch: ${demoDonations} donations, ${demoNotifications} notifications, ${demoSearches} searches, ${demoLogins} logins`);
  }
}

async function printSummary(userIds) {
  const sampleUsers = await User.find({ _id: { $in: userIds } }).select('_id');
  const ids = sampleUsers.map(user => user._id);
  const sampleRequests = await Request.find({ requester: { $in: ids } }).select('_id');
  const requestIds = sampleRequests.map(request => request._id);
  const summary = await Promise.all([
    User.countDocuments({ _id: { $in: ids }, email: { $regex: SAMPLE_EMAIL } }),
    Donation.countDocuments({ donor: { $in: ids } }),
    Request.countDocuments({ _id: { $in: requestIds } }),
    Transaction.countDocuments({ $or: [{ donor: { $in: ids } }, { recipient: { $in: ids } }] }),
    SearchHistory.countDocuments({ user: { $in: ids } }),
    LoginHistory.countDocuments({ user: { $in: ids } }),
    Notification.countDocuments({ user: { $in: ids } })
  ]);
  const rows = [
    ['Users', summary[0], TARGETS.users],
    ['Donations', summary[1], TARGETS.donations],
    ['Requests', summary[2], TARGETS.requests],
    ['Transactions', summary[3], TARGETS.transactions],
    ['Search histories', summary[4], TARGETS.searchHistory],
    ['Login histories', summary[5], TARGETS.loginHistory],
    ['Notifications', summary[6], TARGETS.notifications]
  ];
  console.log('\nFinal sample data counts:');
  console.table(rows.map(([collection, count, expected]) => ({ collection, count, expected })));
  return rows;
}

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed while NODE_ENV is production.');
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGO_URI is required (MONGODB_URI is also accepted for the existing server configuration).');

  const reference = new Date();
  reference.setUTCHours(0, 0, 0, 0);
  console.log('Connecting to MongoDB for Blood Link sample seeding...');
  await mongoose.connect(uri);
  try {
    await removePreviousSampleData();
    const { plans, cuddaloreAplus } = buildDonorPlans();
    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    const userDocuments = createUserDocuments(plans, passwordHash);
    console.log('Inserting 300 sample donor accounts in batches...');
    await batchInsert(User, userDocuments, 50, 'Users');

    console.log('Creating 60 sample emergency requests...');
    const requestDocuments = buildRequestDocuments(plans, reference);
    const requests = await Request.insertMany(requestDocuments);

    const { documents: baseDonations, newestByDonor } = createBaseDonations(plans, reference);
    console.log('Creating 150 compatible sample transactions...');
    const { transactions, completionDonations, completedDonors } = buildTransactions(plans, requests, reference, newestByDonor);
    const donationDocuments = baseDonations.concat(completionDonations);
    if (donationDocuments.length !== TARGETS.donations) throw new Error(`Expected 700 donations, generated ${donationDocuments.length}`);
    console.log('Inserting 700 donation history records in batches...');
    await batchInsert(Donation, donationDocuments, 200, 'Donations');

    const newestDates = new Map();
    for (const donation of donationDocuments) {
      const donorId = String(donation.donor);
      if (!newestDates.has(donorId) || donation.date > newestDates.get(donorId)) newestDates.set(donorId, donation.date);
    }
    const donorUpdates = Array.from(newestDates, ([id, date]) => ({
      updateOne: { filter: { _id: new mongoose.Types.ObjectId(id) }, update: { $set: { lastDonationDate: date } } }
    }));
    if (donorUpdates.length) await User.bulkWrite(donorUpdates);

    await batchInsert(Transaction, transactions, 50, 'Transactions');
    const searchDocuments = createSearchHistory(plans, reference);
    console.log('Inserting 800 search history records in batches...');
    await batchInsert(SearchHistory, searchDocuments, 200, 'Search history');

    const loginDocuments = createLoginHistory(plans, reference);
    console.log('Inserting 1,500 login history records in batches...');
    await batchInsert(LoginHistory, loginDocuments, 250, 'Login history');

    const notificationDocuments = createNotifications(plans, requests, transactions, reference);
    console.log('Inserting 400 notifications in batches...');
    await batchInsert(Notification, notificationDocuments, 200, 'Notifications');

    for (const plan of plans) plan.lastDonationDate = newestDates.get(String(plan.userId)) || null;
    verifyGuaranteedData(plans, donationDocuments, requests, notificationDocuments, searchDocuments, loginDocuments);
    const rows = await printSummary(userDocuments.map(user => user._id));
    if (rows.some(([, count, expected]) => count !== expected)) throw new Error('Final database collection counts do not match the generated sample set.');
    console.log(`\nDemo login: kaviya.raj@sample.bloodlink / ${PASSWORD}`);
    console.log(`Guaranteed donors: ${cuddaloreAplus.filter(plan => plan.available).length} available Cuddalore A+ profiles; ${completedDonors.size} unique completed-transaction donors.`);
    console.log('Sample seeding completed successfully.');
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
}

main().catch(error => {
  console.error(`Seed failed: ${error.message}`);
  if (error.stack) console.error(error.stack);
  process.exitCode = 1;
});
