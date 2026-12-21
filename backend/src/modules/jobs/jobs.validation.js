const { z } = require('zod');

const jobStatusEnum = z.enum(['OPEN', 'CLOSED']);

const createJobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Job title must be at least 3 characters')
    .max(120, 'Job title must be under 120 characters'),
  company: z
    .string()
    .trim()
    .min(2, 'Company or department name must be at least 2 characters')
    .max(100, 'Company name must be under 100 characters'),
  location: z
    .string()
    .trim()
    .min(2, 'Location must be at least 2 characters')
    .max(100, 'Location must be under 100 characters'),
  employmentType: z
    .string()
    .trim()
    .min(2, 'Employment type is required')
    .max(60, 'Employment type must be under 60 characters'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description must be under 5000 characters'),
  requirements: z
    .string()
    .trim()
    .min(10, 'Requirements must be at least 10 characters')
    .max(5000, 'Requirements must be under 5000 characters'),
  status: jobStatusEnum.optional().default('OPEN'),
});

const updateJobSchema = createJobSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

const listJobsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  employmentType: z.string().trim().max(60).optional(),
  location: z.string().trim().max(100).optional(),
  status: z.enum(['OPEN', 'CLOSED', 'ALL']).optional(),
});

module.exports = {
  createJobSchema,
  updateJobSchema,
  listJobsQuerySchema,
};
