const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimiter');

router.post('/login', authLimiter, authController.login);
router.get('/me', authenticate, authController.getMe);

module.exports = router;
