import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Eye, Pencil, Trash2, ArrowUpDown } from 'lucide-react';
import useApplications from '../hooks/useApplications.js';
import { updateApplication, deleteApplication } from '../services/api.js';
import { STATUSES, JOB_TYPES, formatDate } from '../constants.js';
import StatusSelect from '../components/StatusSelect.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Applications() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jobType, setJobType] = useState('');
  const [sort, setSort] = useState('desc');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { applications, loading, error, refetch } = useApplications({ search, status, jobType, sort });

  // Wait until the user stops typing before asking the server
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const hasFilters = search || status || jobType;

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatus('');
    setJobType('');
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      await updateApplication(app._id, { status: newStatus });
      toast.success(`${app.companyName} moved to ${newStatus}`);
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      toast.success('Application deleted');
      setToDelete(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="stack">
      <div className="card filters">
        <div className="search-box">
          <Search size={16} />
          <input type="search" placeholder="Search by company or role" value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)} aria-label="Search applications" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={jobType} onChange={(e) => setJobType(e.target.value)} aria-label="Filter by job type">
          <option value="">All job types</option>
          {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button className="btn" onClick={() => setSort(sort === 'desc' ? 'asc' : 'desc')}>
          <ArrowUpDown size={16} /> {sort === 'desc' ? 'Newest first' : 'Oldest first'}
        </button>
        {hasFilters && <button className="btn btn-ghost" onClick={clearFilters}>Clear filters</button>}
      </div>

      {error && <ErrorMessage message={error} onRetry={refetch} />}
      {loading && <p className="muted">Loading applications...</p>}

      {!loading && !error && applications.length === 0 && (
        hasFilters
          ? <EmptyState title="No matching applications" text="Try a different search or clear the filters." showAction={false} />
          : <EmptyState title="No applications yet" text="Track your first job application to get started." />
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applied on</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td><Link to={`/applications/${app._id}`} className="company-link">{app.companyName}</Link></td>
                    <td>{app.jobRole}</td>
                    <td>{app.jobType}</td>
                    <td>{app.location}</td>
                    <td>{formatDate(app.applicationDate)}</td>
                    <td><StatusSelect value={app.status} onChange={(s) => handleStatusChange(app, s)} /></td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/applications/${app._id}`} className="icon-btn" aria-label="View details" title="View"><Eye size={16} /></Link>
                        <Link to={`/applications/${app._id}/edit`} className="icon-btn" aria-label="Edit" title="Edit"><Pencil size={16} /></Link>
                        <button className="icon-btn danger" onClick={() => setToDelete(app)} aria-label="Delete" title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-foot muted small">Showing {applications.length} application{applications.length === 1 ? '' : 's'}</div>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this application?"
          message={`${toDelete.companyName} - ${toDelete.jobRole} will be removed permanently.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
