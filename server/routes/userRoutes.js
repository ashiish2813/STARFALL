const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/me/profile', requireAuth, userController.getMyProfileData);

module.exports = router;
