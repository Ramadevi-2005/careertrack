const Application = require('../models/Application');

// Wraps async handlers so errors go to the central error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const notFoundError = () => {
  const error = new Error('Application not found');
  error.statusCode = 404;
  return error;
};

// GET /api/applications?search=&status=&jobType=&sort=desc|asc
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort } = req.query;
  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ companyName: regex }, { jobRole: regex }];
  }
  if (status) filter.status = status;
  if (jobType) filter.jobType = jobType;

  const direction = sort === 'asc' ? 1 : -1; // newest first by default
  const applications = await Application.find(filter).sort({ applicationDate: direction, createdAt: -1 });

  res.status(200).json({ success: true, count: applications.length, data: applications });
});

// GET /api/applications/:id
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw notFoundError();
  res.status(200).json({ success: true, data: application });
});

// POST /api/applications
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(req.body);
  res.status(201).json({ success: true, data: application });
});

// PUT /api/applications/:id
const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!application) throw notFoundError();
  res.status(200).json({ success: true, data: application });
});

// DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw notFoundError();
  res.status(200).json({ success: true, message: 'Application deleted' });
});

module.exports = { getApplications, getApplication, createApplication, updateApplication, deleteApplication, asyncHandler };
