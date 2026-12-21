const prisma = require('../../config/prisma');
const { AppError } = require('../../middleware/errorHandler');

async function createApplication(candidateId, { jobId, coverNote }) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true, status: true, title: true },
  });

  if (!job) {
    throw new AppError(404, 'Job posting not found');
  }

  if (job.status !== 'OPEN') {
    throw new AppError(400, 'This job posting is closed and no longer accepting applications');
  }

  const existing = await prisma.application.findUnique({
    where: {
      candidateId_jobId: {
        candidateId,
        jobId,
      },
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, 'You have already submitted an application for this position');
  }

  const application = await prisma.application.create({
    data: {
      candidateId,
      jobId,
      coverNote,
      status: 'APPLIED',
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          company: true,
          location: true,
          employmentType: true,
          status: true,
        },
      },
    },
  });

  return application;
}

async function listMyApplications(candidateId) {
  return prisma.application.findMany({
    where: { candidateId },
    orderBy: { createdAt: 'desc' },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          company: true,
          location: true,
          employmentType: true,
          status: true,
        },
      },
    },
  });
}

async function listAllApplications({ search, status, jobId }) {
  const where = {};

  if (status && status !== 'ALL') {
    where.status = status;
  }

  if (jobId && jobId !== 'ALL') {
    where.jobId = jobId;
  }

  if (search) {
    where.OR = [
      { candidate: { name: { contains: search, mode: 'insensitive' } } },
      { candidate: { email: { contains: search, mode: 'insensitive' } } },
      { job: { title: { contains: search, mode: 'insensitive' } } },
      { job: { company: { contains: search, mode: 'insensitive' } } },
    ];
  }

  return prisma.application.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      },
      job: {
        select: {
          id: true,
          title: true,
          company: true,
          location: true,
          employmentType: true,
          status: true,
        },
      },
    },
  });
}

async function updateApplicationStatus(applicationId, status) {
  const existing = await prisma.application.findUnique({
    where: { id: applicationId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, 'Application not found');
  }

  return prisma.application.update({
    where: { id: applicationId },
    data: { status },
    include: {
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      },
      job: {
        select: {
          id: true,
          title: true,
          company: true,
          location: true,
          employmentType: true,
          status: true,
        },
      },
    },
  });
}

module.exports = {
  createApplication,
  listMyApplications,
  listAllApplications,
  updateApplicationStatus,
};
