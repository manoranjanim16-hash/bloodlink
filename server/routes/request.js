const router = require('express').Router();
const controller = require('../controllers/request');
const auth = require('../middleware/auth');
router.get('/urgent', (req, res, next) => controller.list(req, res).catch(next));
router.get('/', (req, res, next) => {
  if (!req.headers.authorization) return controller.list(req, res).catch(next);
  auth(req, res, error => error ? next(error) : controller.list(req, res).catch(next));
});
router.post('/', auth, (req, res, next) => controller.create(req, res).catch(next));
router.post('/:id/respond', auth, (req, res, next) => controller.respond(req, res).catch(next));
router.post('/:id/close', auth, (req, res, next) => controller.close(req, res).catch(next));
module.exports = router;
