const applicationsService = require('./applications.service');

async function create(req, res, next) {
  try {
    // Candidate identity is always derived from the authenticated token.
    const application = await applicationsService.createApplication(req.user.id, req.body);
    res.status(201).json({
      success: true,
      data: { application },
    });
  } catch (err) {
    next(err);
  }
}

async function listMine(req, res, next) {
  try {
    const applications = await applicationsService.listMyApplications(req.user.id);
    res.status(200).json({
      success: true,
      data: { applications },
    });
  } catch (err) {
    next(err);
  }
}

async function listAll(req, res, next) {
  try {
    const applications = await applicationsService.listAllApplications(
      req.validatedQuery || {}
    );
    res.status(200).json({
      success: true,
      data: { applications },
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const application = await applicationsService.updateApplicationStatus(
      req.params.id,
      req.body.status
    );
    res.status(200).json({
      success: true,
      data: { application },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  listMine,
  listAll,
  updateStatus,
};
