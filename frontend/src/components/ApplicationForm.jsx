import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { STATUSES, JOB_TYPES, toInputDate } from '../constants.js';

const emptyForm = {
  companyName: '',
  jobRole: '',
  jobDescription: '',
  jobType: 'Full-time',
  location: '',
  applicationDate: new Date().toISOString().slice(0, 10),
  status: 'Applied',
  applicationUrl: '',
  salary: '',
  interviewDate: '',
  notes: '',
};

// Turns an application from the API into form values
const toFormValues = (application) => ({
  ...emptyForm,
  ...application,
  applicationDate: toInputDate(application.applicationDate),
  interviewDate: toInputDate(application.interviewDate),
});

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// Returns an object like { companyName: 'Company name is required' }
const validate = (values) => {
  const errors = {};
  if (!values.companyName.trim()) errors.companyName = 'Company name is required';
  else if (values.companyName.length > 100) errors.companyName = 'Keep the company name under 100 characters';
  if (!values.jobRole.trim()) errors.jobRole = 'Job role is required';
  else if (values.jobRole.length > 100) errors.jobRole = 'Keep the job role under 100 characters';
  if (!values.location.trim()) errors.location = 'Location is required';
  if (!values.applicationDate) errors.applicationDate = 'Application date is required';
  if (values.applicationUrl.trim() && !isHttpUrl(values.applicationUrl.trim())) {
    errors.applicationUrl = 'Enter a full link starting with http:// or https://';
  }
  if (values.interviewDate && values.applicationDate && values.interviewDate < values.applicationDate) {
    errors.interviewDate = 'Interview date cannot be before the application date';
  }
  if (values.jobDescription.length > 5000) errors.jobDescription = 'Keep the description under 5000 characters';
  if (values.notes.length > 2000) errors.notes = 'Keep notes under 2000 characters';
  return errors;
};

export default function ApplicationForm({ initialValues, onSubmit, submitting, submitLabel }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues ? toFormValues(initialValues) : emptyForm);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(values);
  };

  // Small helper so each field has the same label and error layout
  const field = (name, label, input, full = false) => (
    <div className={`field ${full ? 'field-full' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {input}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  const textInput = (name, type = 'text', placeholder = '') => (
    <input id={name} name={name} type={type} value={values[name]} onChange={handleChange}
      placeholder={placeholder} className={errors[name] ? 'invalid' : ''} />
  );

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {field('companyName', 'Company name *', textInput('companyName', 'text', 'e.g. Acme Technologies'))}
        {field('jobRole', 'Job role *', textInput('jobRole', 'text', 'e.g. Frontend Developer'))}
        {field('jobType', 'Job type *', (
          <select id="jobType" name="jobType" value={values.jobType} onChange={handleChange}>
            {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        ))}
        {field('location', 'Location *', textInput('location', 'text', 'e.g. Bengaluru or Remote'))}
        {field('applicationDate', 'Application date *', textInput('applicationDate', 'date'))}
        {field('status', 'Status', (
          <select id="status" name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        ))}
        {field('salary', 'Salary / package', textInput('salary', 'text', 'e.g. 6 LPA or 25,000 per month'))}
        {field('interviewDate', 'Interview date', textInput('interviewDate', 'date'))}
        {field('applicationUrl', 'Job application URL', textInput('applicationUrl', 'url', 'https://company.com/careers/123'), true)}
        {field('jobDescription', 'Job description', (
          <textarea id="jobDescription" name="jobDescription" rows="4" value={values.jobDescription}
            onChange={handleChange} placeholder="Paste the key responsibilities or requirements" />
        ), true)}
        {field('notes', 'Notes', (
          <textarea id="notes" name="notes" rows="3" value={values.notes}
            onChange={handleChange} placeholder="Referral, contacts, preparation reminders" />
        ), true)}
      </div>
      <div className="form-actions">
        <button type="button" className="btn" onClick={() => navigate(-1)} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
