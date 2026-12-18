const router = require('express').Router();
const controller = require('../controllers/auth');
const auth = require('../middleware/auth');
router.post('/register', (req, res, next) => controller.register(req, res).catch(next));
router.post('/login', (req, res, next) => controller.login(req, res).catch(next));
router.get('/me', auth, (req, res, next) => controller.me(req, res).catch(next));
module.exports = router;
