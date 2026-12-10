import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { getApplication, updateApplication, deleteApplication } from '../services/api.js';
import { formatDate } from '../constants.js';
import StatusSelect from '../components/StatusSelect.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setApp(await getApplication(id));
    } catch (err) {
      setError(err.status === 404 ? 'This application no longer exists.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatusChange = async (status) => {
    try {
      setApp(await updateApplication(id, { status }));
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(id);
      toast.success('Application deleted');
      navigate('/applications');
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <p className="muted">Loading application...</p>;
  if (error) {
    return (
      <div className="stack">
        <ErrorMessage message={error} onRetry={load} />
        <Link to="/applications" className="link"><ArrowLeft size={14} /> Back to applications</Link>
      </div>
    );
  }

  const details = [
    ['Job type', app.jobType],
    ['Location', app.location],
    ['Applied on', formatDate(app.applicationDate)],
    ['Interview date', formatDate(app.interviewDate)],
    ['Salary / package', app.salary || '-'],
  ];

  return (
    <div className="stack">
      <Link to="/applications" className="link"><ArrowLeft size={14} /> Back to applications</Link>

      <div className="card">
        <div className="detail-head">
          <div>
            <h2 className="detail-title">{app.companyName}</h2>
            <p className="muted">{app.jobRole}</p>
          </div>
          <div className="detail-actions">
            <StatusSelect value={app.status} onChange={handleStatusChange} />
            <Link to={`/applications/${id}/edit`} className="btn"><Pencil size={14} /> Edit</Link>
            <button className="btn btn-danger-outline" onClick={() => setConfirmOpen(true)}><Trash2 size={14} /> Delete</button>
          </div>
        </div>

        <dl className="detail-grid">
          {details.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
          <div>
            <dt>Application link</dt>
            <dd>
              {app.applicationUrl
                ? <a href={app.applicationUrl} target="_blank" rel="noreferrer" className="link">Open posting <ExternalLink size={13} /></a>
                : '-'}
            </dd>
          </div>
        </dl>

        <h3 className="section-title">Job description</h3>
        <p className="pre-text">{app.jobDescription || 'No description added.'}</p>

        <h3 className="section-title">Notes</h3>
        <p className="pre-text">{app.notes || 'No notes added.'}</p>

        <p className="muted small">Added {formatDate(app.createdAt)} - Last updated {formatDate(app.updatedAt)}</p>
      </div>

      {confirmOpen && (
        <ConfirmDialog
          title="Delete this application?"
          message={`${app.companyName} - ${app.jobRole} will be removed permanently.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}
