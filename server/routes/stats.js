const router = require('express').Router();
const controller = require('../controllers/stats');
router.get('/', (req, res, next) => controller.get(req, res).catch(next));
module.exports = router;
