const express = require('express');
const applicationsController = require('./applications.controller');
const { authenticate, authorize } = require('../../middleware/auth');
const { validateBody, validateQuery } = require('../../middleware/validate');
const {
  createApplicationSchema,
  updateApplicationStatusSchema,
  listAdminApplicationsQuerySchema,
} = require('./applications.validation');

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize('CANDIDATE'),
  validateBody(createApplicationSchema),
  applicationsController.create
);

router.get(
  '/me',
  authenticate,
  authorize('CANDIDATE'),
  applicationsController.listMine
);

router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  validateQuery(listAdminApplicationsQuerySchema),
  applicationsController.listAll
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  validateBody(updateApplicationStatusSchema),
  applicationsController.updateStatus
);

module.exports = router;
