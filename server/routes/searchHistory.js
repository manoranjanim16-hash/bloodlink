const router = require('express').Router();
const controller = require('../controllers/searchHistory');
const auth = require('../middleware/auth');
router.use(auth);
router.get('/', (req, res, next) => controller.list(req, res).catch(next));
router.delete('/:id', (req, res, next) => controller.remove(req, res).catch(next));
router.delete('/', (req, res, next) => controller.clear(req, res).catch(next));
module.exports = router;
