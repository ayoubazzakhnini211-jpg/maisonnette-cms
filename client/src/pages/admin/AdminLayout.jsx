import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api, tokens } from '../../api.js';
import { Logo } from '../../components/ShopLayout.jsx';
import '../../admin.css';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const NAV = [
  { to: '/admin', end: true, label: 'Tableau de bord', d: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z' },
  { to: '/admin/commandes', label: 'Commandes', d: 'M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7ZM9 7V6a3 3 0 0 1 6 0v1' },
  { to: '/admin/produits', label: 'Produits', d: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8' },
  { to: '/admin/sources', label: 'Sources de trafic', d: 'M3 3v18h18M7 15l4-4 3 3 5-6' },
  { to: '/admin/clients', label: 'Clients', d: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8' },
];

export default function AdminLayout() {
  const [admin, setAdmin] = useState(null);
  const [checked, setChecked] = useState(false);
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const hasToken = !!tokens.get('admin');

  useEffect(() => {
    if (!hasToken) return;
    api('/auth/admin/me', { as: 'admin' })
      .then((d) => setAdmin(d.admin))
      .catch(() => tokens.set('admin', null))
      .finally(() => setChecked(true));
  }, [hasToken]);

  if (!hasToken || (checked && !admin)) return <Navigate to="/admin/connexion" replace />;
  if (!admin) return <div className="admin-loading">Chargement…</div>;

  const logout = () => {
    tokens.set('admin', null);
    navigate('/admin/connexion', { replace: true });
  };

  return (
    <div className={`admin ${menu ? 'menu-open' : ''}`}>
      <aside className="admin-side">
        <div className="admin-brand"><Logo /><span className="admin-tag">Admin</span></div>
        <nav onClick={() => setMenu(false)}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="admin-nav"><Icon d={n.d} />{n.label}</NavLink>
          ))}
        </nav>
        <div className="admin-side-foot">
          <a href="/" target="_blank" rel="noreferrer" className="admin-nav"><Icon d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />Voir la boutique</a>
          <div className="admin-user">
            <span className="avatar-fallback">{admin.email[0].toUpperCase()}</span>
            <div><strong>{admin.name}</strong><small>{admin.email}</small></div>
          </div>
          <button className="btn btn-ghost btn-sm btn-block" onClick={logout}>Se déconnecter</button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="btn btn-icon btn-flat menu-toggle" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
      <div className="admin-scrim" onClick={() => setMenu(false)} />
    </div>
  );
}
