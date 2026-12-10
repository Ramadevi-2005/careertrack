import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Send, ClipboardCheck, CalendarClock, BadgeCheck, XCircle, PauseCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import { getDashboardStats, getApplications } from '../services/api.js';
import { STATUS_COLORS, formatDate } from '../constants.js';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, applications] = await Promise.all([getDashboardStats(), getApplications({ sort: 'desc' })]);
      setStats(statsData);
      setRecent(applications.slice(0, 5));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p className="muted">Loading dashboard...</p>;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (stats.total === 0) {
    return <EmptyState title="No applications yet" text="Add your first application to see your numbers and chart here." />;
  }

  const cards = [
    { label: 'Total applications', value: stats.total, icon: Briefcase, color: '#2F4B7C' },
    { label: 'Applied', value: stats.applied, icon: Send, color: STATUS_COLORS.Applied },
    { label: 'Assessments', value: stats.assessment, icon: ClipboardCheck, color: STATUS_COLORS.Assessment },
    { label: 'Interviews', value: stats.interview, icon: CalendarClock, color: STATUS_COLORS.Interview },
    { label: 'Selected', value: stats.selected, icon: BadgeCheck, color: STATUS_COLORS.Selected },
    { label: 'Rejected', value: stats.rejected, icon: XCircle, color: STATUS_COLORS.Rejected },
  ];

  const chartData = [
    { name: 'Applied', count: stats.applied },
    { name: 'Assessment', count: stats.assessment },
    { name: 'Interview', count: stats.interview },
    { name: 'Selected', count: stats.selected },
    { name: 'Rejected', count: stats.rejected },
    { name: 'On Hold', count: stats.onHold },
  ];

  return (
    <div className="stack">
      <section className="stat-grid">
        {cards.map((card) => <StatCard key={card.label} {...card} />)}
      </section>

      <div className="dash-grid">
        <section className="card">
          <h2 className="card-title">Applications by status</h2>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#667085' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#667085' }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#F2F4F7' }} />
                <Bar dataKey="count" name="Applications" radius={[4, 4, 0, 0]}>
                  {chartData.map((item) => <Cell key={item.name} fill={STATUS_COLORS[item.name]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {stats.onHold > 0 && (
            <p className="muted small"><PauseCircle size={14} style={{ verticalAlign: '-2px' }} /> {stats.onHold} on hold</p>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Recent applications</h2>
            <Link to="/applications" className="link">View all</Link>
          </div>
          <ul className="recent-list">
            {recent.map((app) => (
              <li key={app._id}>
                <Link to={`/applications/${app._id}`} className="recent-item">
                  <div>
                    <strong>{app.companyName}</strong>
                    <div className="muted small">{app.jobRole} - {formatDate(app.applicationDate)}</div>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
