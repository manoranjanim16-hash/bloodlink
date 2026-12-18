const router = require('express').Router();
const controller = require('../controllers/notification');
const auth = require('../middleware/auth');
router.use(auth);
router.get('/', (req, res, next) => controller.list(req, res).catch(next));
router.post('/read', (req, res, next) => controller.read(req, res).catch(next));
module.exports = router;
