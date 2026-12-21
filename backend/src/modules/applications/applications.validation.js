const { z } = require('zod');

const APPLICATION_STATUSES = [
  'APPLIED',
  'SHORTLISTED',
  'INTERVIEW',
  'SELECTED',
  'REJECTED',
];

const createApplicationSchema = z.object({
  jobId: z.string().trim().min(1, 'Job ID is required'),
  coverNote: z
    .string()
    .trim()
    .min(20, 'Cover note must be at least 20 characters')
    .max(3000, 'Cover note must be under 3000 characters'),
});

const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
    }),
  }),
});

const listAdminApplicationsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum([...APPLICATION_STATUSES, 'ALL']).optional(),
  jobId: z.string().trim().optional(),
});

module.exports = {
  APPLICATION_STATUSES,
  createApplicationSchema,
  updateApplicationStatusSchema,
  listAdminApplicationsQuerySchema,
};
