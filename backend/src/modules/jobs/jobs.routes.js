const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const { env } = require('../../config/env');
const jobsController = require('./jobs.controller');
const { authenticate, authorize } = require('../../middleware/auth');
const { validateBody, validateQuery } = require('../../middleware/validate');
const {
  createJobSchema,
  updateJobSchema,
  listJobsQuerySchema,
} = require('./jobs.validation');

const router = express.Router();

async function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.slice(7).trim();
    if (!token) return next();
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true },
    });
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens on public read routes; protected routes use strict authenticate.
  }
  return next();
}

router.get(
  '/',
  optionalAuthenticate,
  validateQuery(listJobsQuerySchema),
  jobsController.list
);
router.get('/:id', optionalAuthenticate, jobsController.getById);

router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validateBody(createJobSchema),
  jobsController.create
);
router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validateBody(updateJobSchema),
  jobsController.update
);

module.exports = router;
