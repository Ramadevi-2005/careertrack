const mongoose = require('mongoose');
const { STATUSES, JOB_TYPES } = require('../models/Application');

const FIELDS = [
  'companyName', 'jobRole', 'jobDescription', 'jobType', 'location',
  'applicationDate', 'status', 'applicationUrl', 'salary', 'interviewDate', 'notes',
];
const REQUIRED = ['companyName', 'jobRole', 'jobType', 'location', 'applicationDate'];

const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());

// Rejects malformed ids such as /api/applications/abc before they reach the database
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    const error = new Error('Invalid application ID');
    error.statusCode = 400;
    return next(error);
  }
  next();
};

// Keeps only known fields and checks them. On create all required fields must be present;
// on update only the fields that were sent are checked (so { status } alone is allowed).
const validateApplication = (isUpdate) => (req, res, next) => {
  const body = {};
  FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) body[field] = req.body[field];
  });

  const errors = [];

  REQUIRED.forEach((field) => {
    const missing = body[field] === undefined || String(body[field]).trim() === '';
    if (missing && (!isUpdate || body[field] !== undefined)) errors.push(`${field} is required`);
  });

  if (body.jobType && !JOB_TYPES.includes(body.jobType)) errors.push(`jobType must be one of: ${JOB_TYPES.join(', ')}`);
  if (body.status && !STATUSES.includes(body.status)) errors.push(`status must be one of: ${STATUSES.join(', ')}`);
  if (body.applicationDate && !isValidDate(body.applicationDate)) errors.push('applicationDate is not a valid date');
  if (body.interviewDate && !isValidDate(body.interviewDate)) errors.push('interviewDate is not a valid date');

  if (isUpdate && Object.keys(body).length === 0) errors.push('No valid fields were provided to update');

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  // An empty interview date means "no interview scheduled"
  if (body.interviewDate === '') body.interviewDate = null;

  req.body = body;
  next();
};

module.exports = { validateObjectId, validateApplication };
