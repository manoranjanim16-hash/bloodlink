const router = require('express').Router();
const controller = require('../controllers/donor');
const auth = require('../middleware/auth');
router.get('/', (req, res, next) => {
  if (!req.headers.authorization) return controller.list(req, res).catch(next);
  auth(req, res, error => error ? next(error) : controller.list(req, res).catch(next));
});
router.put('/profile', auth, (req, res, next) => controller.updateProfile(req, res).catch(next));
module.exports = router;
