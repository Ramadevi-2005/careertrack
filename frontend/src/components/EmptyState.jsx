import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title, text, showAction = true }) {
  return (
    <div className="empty">
      <Inbox size={32} />
      <h3>{title}</h3>
      <p className="muted">{text}</p>
      {showAction && <Link to="/applications/new" className="btn btn-primary">Add application</Link>}
    </div>
  );
}
