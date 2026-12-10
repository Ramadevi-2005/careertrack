import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

const getTitle = (path) => {
  if (path === '/') return 'Dashboard';
  if (path === '/applications') return 'Applications';
  if (path === '/applications/new') return 'Add application';
  if (path.endsWith('/edit')) return 'Edit application';
  if (path.startsWith('/applications/')) return 'Application details';
  return 'CareerTrack';
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const onFormPage = pathname === '/applications/new' || pathname.endsWith('/edit');

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <h1 className="topbar-title">{getTitle(pathname)}</h1>
      </div>
      {!onFormPage && (
        <Link to="/applications/new" className="btn btn-primary">
          <Plus size={16} /> Add application
        </Link>
      )}
    </header>
  );
}
