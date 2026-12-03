const router = require('express').Router();
const controller = require('../controllers/assessment.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(requireAuth);
router.post('/', asyncHandler(controller.createAssessment));
router.get('/', asyncHandler(controller.listAssessments));
router.get('/latest', asyncHandler(controller.latestAssessment));
router.get('/baseline', asyncHandler(controller.baselineAssessment));
router.get('/:id', asyncHandler(controller.getAssessment));
router.delete('/:id', asyncHandler(controller.deleteAssessment));

module.exports = router;
