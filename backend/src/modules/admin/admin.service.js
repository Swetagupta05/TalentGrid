const prisma = require('../../config/prisma');
const { APPLICATION_STATUSES } = require('../applications/applications.validation');

async function getDashboardStats() {
  const [
    totalJobs,
    openJobs,
    closedJobs,
    totalCandidates,
    totalApplications,
    statusGroups,
    recentApplications,
    jobsWithCounts,
  ] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { status: 'OPEN' } }),
    prisma.job.count({ where: { status: 'CLOSED' } }),
    prisma.user.count({ where: { role: 'CANDIDATE' } }),
    prisma.application.count(),
    prisma.application.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
    prisma.application.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        candidate: {
          select: { id: true, name: true, email: true },
        },
        job: {
          select: { id: true, title: true, company: true, location: true },
        },
      },
    }),
    prisma.job.findMany({
      take: 5,
      orderBy: { applications: { _count: 'desc' } },
      select: {
        id: true,
        title: true,
        company: true,
        location: true,
        employmentType: true,
        status: true,
        _count: { select: { applications: true } },
      },
    }),
  ]);

  const statusCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  for (const row of statusGroups) {
    statusCounts[row.status] = row._count.status;
  }

  return {
    summary: {
      totalJobs,
      openJobs,
      closedJobs,
      totalCandidates,
      totalApplications,
    },
    statusBreakdown: statusCounts,
    recentApplications,
    topJobs: jobsWithCounts.map(({ _count, ...job }) => ({
      ...job,
      applicationCount: _count.applications,
    })),
  };
}

module.exports = {
  getDashboardStats,
};
