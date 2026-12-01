const express = require('express');
const router = express.Router();
const reactionController = require('../controllers/reactionController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/:momentId', requireAuth, reactionController.addReaction);
router.delete('/:momentId/:reactionType', requireAuth, reactionController.removeReaction);

module.exports = router;
