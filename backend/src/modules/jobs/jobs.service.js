const prisma = require('../../config/prisma');
const { AppError } = require('../../middleware/errorHandler');

async function listJobs(filters, viewer) {
  const { q, employmentType, location, status } = filters;
  const isAdmin = viewer?.role === 'ADMIN';

  const where = {};

  if (isAdmin) {
    if (status && status !== 'ALL') {
      where.status = status;
    }
  } else {
    where.status = 'OPEN';
  }

  if (employmentType && employmentType !== 'ALL') {
    where.employmentType = {
      equals: employmentType,
      mode: 'insensitive',
    };
  }

  if (location) {
    where.location = {
      contains: location,
      mode: 'insensitive',
    };
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { company: { contains: q, mode: 'insensitive' } },
      { location: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { requirements: { contains: q, mode: 'insensitive' } },
    ];
  }

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      ...(isAdmin ? { _count: { select: { applications: true } } } : {}),
      ...(viewer?.role === 'CANDIDATE'
        ? {
            applications: {
              where: { candidateId: viewer.id },
              select: { id: true, status: true, createdAt: true },
            },
          }
        : {}),
    },
  });

  return jobs.map((job) => {
    const { applications, _count, ...rest } = job;
    return {
      ...rest,
      ...(isAdmin ? { applicationCount: _count?.applications ?? 0 } : {}),
      ...(viewer?.role === 'CANDIDATE'
        ? { myApplication: applications?.[0] ?? null }
        : {}),
    };
  });
}

async function getJobById(jobId, viewer) {
  const isAdmin = viewer?.role === 'ADMIN';

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      ...(isAdmin ? { _count: { select: { applications: true } } } : {}),
      ...(viewer?.role === 'CANDIDATE'
        ? {
            applications: {
              where: { candidateId: viewer.id },
              select: { id: true, status: true, coverNote: true, createdAt: true, updatedAt: true },
            },
          }
        : {}),
    },
  });

  if (!job) {
    throw new AppError(404, 'Job posting not found');
  }

  // Non-admins can view open jobs, or a closed job only if they already applied to it.
  if (!isAdmin && job.status !== 'OPEN') {
    const hasApplied = viewer?.role === 'CANDIDATE' && job.applications?.length > 0;
    if (!hasApplied) {
      throw new AppError(404, 'Job posting not found');
    }
  }

  const { applications, _count, ...rest } = job;
  return {
    ...rest,
    ...(isAdmin ? { applicationCount: _count?.applications ?? 0 } : {}),
    ...(viewer?.role === 'CANDIDATE'
      ? { myApplication: applications?.[0] ?? null }
      : {}),
  };
}

async function createJob(data) {
  return prisma.job.create({
    data,
  });
}

async function updateJob(jobId, data) {
  const existing = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, 'Job posting not found');
  }

  return prisma.job.update({
    where: { id: jobId },
    data,
    include: {
      _count: { select: { applications: true } },
    },
  });
}

module.exports = {
  listJobs,
  getJobById,
  createJob,
  updateJob,
};
