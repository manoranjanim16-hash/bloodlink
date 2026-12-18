const router = require('express').Router();
const controller = require('../controllers/donation');
const auth = require('../middleware/auth');
router.post('/', auth, (req, res, next) => controller.create(req, res).catch(next));
router.get('/', auth, (req, res, next) => controller.list(req, res).catch(next));
module.exports = router;
