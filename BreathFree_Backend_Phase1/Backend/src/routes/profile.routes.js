const router = require('express').Router();
const { getProfile, updateProfile } = require('../controllers/profile.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(requireAuth);
router.get('/', asyncHandler(getProfile));
router.put('/', asyncHandler(updateProfile));

module.exports = router;
