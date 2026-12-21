const express = require('express');
const adminController = require('./admin.controller');
const { authenticate, authorize } = require('../../middleware/auth');

const router = express.Router();

router.get('/stats', authenticate, authorize('ADMIN'), adminController.getStats);

module.exports = router;
