export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'On Hold'];
export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];

// Chart colours match the badge colours in index.css
export const STATUS_COLORS = {
  Applied: '#3B6FD4',
  Assessment: '#C27A0E',
  Interview: '#7A4FD6',
  Selected: '#1F8F5F',
  Rejected: '#C9402F',
  'On Hold': '#6B7685',
};

// Turns "On Hold" into "on-hold" for CSS class names
export const statusClass = (status) => 'status-' + String(status).toLowerCase().replace(/\s+/g, '-');

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Converts an ISO date from the API into the YYYY-MM-DD format that <input type="date"> needs
export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
