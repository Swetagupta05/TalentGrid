const jobsService = require('./jobs.service');

async function list(req, res, next) {
  try {
    const jobs = await jobsService.listJobs(req.validatedQuery || {}, req.user || null);
    res.status(200).json({
      success: true,
      data: { jobs },
    });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const job = await jobsService.getJobById(req.params.id, req.user || null);
    res.status(200).json({
      success: true,
      data: { job },
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const job = await jobsService.createJob(req.body);
    res.status(201).json({
      success: true,
      data: { job },
    });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await jobsService.updateJob(req.params.id, req.body);
    const { _count, ...job } = updated;
    res.status(200).json({
      success: true,
      data: {
        job: {
          ...job,
          applicationCount: _count?.applications ?? 0,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  getById,
  create,
  update,
};
