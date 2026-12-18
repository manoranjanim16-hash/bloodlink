const router = require('express').Router();
const controller = require('../controllers/transaction');
const auth = require('../middleware/auth');
router.use(auth);
router.get('/', (req, res, next) => controller.list(req, res).catch(next));
router.patch('/:id/status', (req, res, next) => controller.updateStatus(req, res).catch(next));
module.exports = router;
