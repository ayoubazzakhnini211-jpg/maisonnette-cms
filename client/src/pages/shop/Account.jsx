import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { money, formatDate } from '../../utils.js';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function Account() {
  const { customer, orders, loading, logout } = useAuth();

  if (loading) return <div className="container section"><div className="card skeleton tall" /></div>;
  if (!customer) return <Navigate to="/connexion" replace />;

  return (
    <div className="container section account">
      <div className="account-head">
        {customer.avatar && <img src={customer.avatar} alt="" referrerPolicy="no-referrer" className="avatar-lg" />}
        <div>
          <h1>Bonjour {customer.name?.split(' ')[0]} 👋</h1>
          <p className="muted">{customer.email}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={logout}>Se déconnecter</button>
      </div>

      <h2>Mes commandes</h2>
      {orders.length === 0 ? (
        <div className="card empty">Vous n’avez pas encore commandé. Vos prochaines commandes apparaîtront ici.</div>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <div key={o._id} className="card order-row">
              <div>
                <strong>{o.number}</strong>
                <p className="muted small">{formatDate(o.createdAt)} · {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
              </div>
              <StatusBadge status={o.status} />
              <strong>{money(o.total)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
