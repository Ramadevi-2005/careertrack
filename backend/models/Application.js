const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'On Hold'];
const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];

const isHttpUrl = (value) => {
  if (!value) return true; // the URL is optional
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: { values: JOB_TYPES, message: 'Job type must be one of: ' + JOB_TYPES.join(', ') },
      required: [true, 'Job type is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Applied',
    },
    applicationUrl: {
      type: String,
      trim: true,
      default: '',
      validate: { validator: isHttpUrl, message: 'Application URL must start with http:// or https://' },
    },
    salary: { type: String, trim: true, maxlength: [50, 'Salary cannot exceed 50 characters'], default: '' },
    interviewDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: [2000, 'Notes cannot exceed 2000 characters'], default: '' },
  },
  { timestamps: true, collection: 'applications' }
);

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
module.exports.JOB_TYPES = JOB_TYPES;
