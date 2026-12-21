const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'TalentGridAdmin!2026';
  const candidatePassword = process.env.SEED_CANDIDATE_PASSWORD || 'CandidatePass!2026';

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const candidateHash = await bcrypt.hash(candidatePassword, 12);

  await prisma.user.upsert({
    where: { email: 'admin@talentgrid.io' },
    update: {},
    create: {
      name: 'Elena Vance',
      email: 'admin@talentgrid.io',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  const candidateOne = await prisma.user.upsert({
    where: { email: 'maya.lin@example.com' },
    update: {},
    create: {
      name: 'Maya Lin',
      email: 'maya.lin@example.com',
      passwordHash: candidateHash,
      role: 'CANDIDATE',
    },
  });

  const candidateTwo = await prisma.user.upsert({
    where: { email: 'marcus.cole@example.com' },
    update: {},
    create: {
      name: 'Marcus Cole',
      email: 'marcus.cole@example.com',
      passwordHash: candidateHash,
      role: 'CANDIDATE',
    },
  });

  const jobsData = [
    {
      title: 'Senior Full-Stack Engineer',
      company: 'TalentGrid Core Platform',
      location: 'San Francisco, CA (Hybrid)',
      employmentType: 'Full-Time',
      status: 'OPEN',
      description:
        'Design and ship core recruitment workflow services, real-time candidate tracking views, and resilient REST APIs powering TalentGrid.',
      requirements:
        '5+ years with React, Node.js, Express, and PostgreSQL.\nExperience designing relational schemas with Prisma or SQL.\nStrong grasp of API security, validation, and clean UI craft.',
    },
    {
      title: 'Product Designer, Design Systems',
      company: 'Northstar Studio',
      location: 'Remote (US / Canada)',
      employmentType: 'Full-Time',
      status: 'OPEN',
      description:
        'Shape our visual language across enterprise hiring workflows, data-dense dashboards, and candidate-facing application journeys.',
      requirements:
        '4+ years building B2B SaaS design systems.\nDeep fluency in typography, spacing systems, and accessible UI states.\nPortfolio demonstrating end-to-end product thinking.',
    },
    {
      title: 'Backend Platform Engineer',
      company: 'Vanguard FinTech',
      location: 'New York, NY (On-Site)',
      employmentType: 'Full-Time',
      status: 'OPEN',
      description:
        'Build high-throughput ingestion pipelines, role-based access controls, and observability tooling for regulated financial workflows.',
      requirements:
        '3+ years building Node.js or Go APIs backed by PostgreSQL.\nSolid understanding of indexing, transactions, and query optimization.\nFamiliarity with security auditing and automated testing.',
    },
    {
      title: 'Talent Operations Specialist',
      company: 'TalentGrid People Ops',
      location: 'Austin, TX (Hybrid)',
      employmentType: 'Contract',
      status: 'OPEN',
      description:
        'Partner with hiring managers to streamline interview loops, calibrate candidate rubrics, and maintain an exceptional candidate experience.',
      requirements:
        '2+ years in technical recruiting coordination or talent operations.\nStrong written communication and stakeholder management.\nExperience working inside modern ATS platforms.',
    },
    {
      title: 'Frontend Accessibility Engineer',
      company: 'Civic Cloud',
      location: 'Remote',
      employmentType: 'Full-Time',
      status: 'CLOSED',
      description:
        'Lead WCAG 2.2 AA compliance audits and build reusable accessible primitives across customer-facing web portals.',
      requirements:
        '3+ years with React, semantic HTML, ARIA patterns, and keyboard navigation.\nExperience with automated and manual screen-reader testing.',
    },
  ];

  const existingJobsCount = await prisma.job.count();
  if (existingJobsCount === 0) {
    for (const jobData of jobsData) {
      await prisma.job.create({ data: jobData });
    }
  }

  const allJobs = await prisma.job.findMany({ orderBy: { createdAt: 'asc' } });
  if (allJobs.length >= 3) {
    await prisma.application.upsert({
      where: {
        candidateId_jobId: {
          candidateId: candidateOne.id,
          jobId: allJobs[0].id,
        },
      },
      update: {},
      create: {
        candidateId: candidateOne.id,
        jobId: allJobs[0].id,
        status: 'INTERVIEW',
        coverNote:
          'I have spent the past five years architecting React and Node.js SaaS platforms backed by PostgreSQL and Prisma, with a focus on accessible interfaces and clean API contracts.',
      },
    });

    await prisma.application.upsert({
      where: {
        candidateId_jobId: {
          candidateId: candidateOne.id,
          jobId: allJobs[2].id,
        },
      },
      update: {},
      create: {
        candidateId: candidateOne.id,
        jobId: allJobs[2].id,
        status: 'SHORTLISTED',
        coverNote:
          'Excited to bring my experience in PostgreSQL query performance, RBAC middleware, and automated integration testing to the Backend Platform team.',
      },
    });

    await prisma.application.upsert({
      where: {
        candidateId_jobId: {
          candidateId: candidateTwo.id,
          jobId: allJobs[1].id,
        },
      },
      update: {},
      create: {
        candidateId: candidateTwo.id,
        jobId: allJobs[1].id,
        status: 'APPLIED',
        coverNote:
          'I have led component library architecture and SaaS workflow redesigns for B2B recruiting tools and would love to contribute to Northstar Studio.',
      },
    });
  }

  console.log('TalentGrid database seed completed.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
