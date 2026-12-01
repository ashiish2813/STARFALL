const express = require('express');
const router = express.Router();
const momentController = require('../controllers/momentController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, momentController.getMoments);
router.get('/stats', momentController.getStats);
router.get('/featured', optionalAuth, momentController.getFeatured);
router.get('/random', optionalAuth, momentController.getRandomMoment);
router.get('/replay', optionalAuth, momentController.getDailyReplay);
router.get('/:id', optionalAuth, momentController.getMomentById);
router.post('/', requireAuth, momentController.createMoment);
router.delete('/:id', requireAuth, momentController.deleteMoment);

module.exports = router;
