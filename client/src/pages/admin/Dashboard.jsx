import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { money, formatDateTime } from '../../utils.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats', { as: 'admin' }).then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!s) return <div className="admin-loading">Chargement…</div>;

  const max = Math.max(1, ...s.days.map((d) => d.revenue));
  const marginPct = s.revenue ? Math.round((s.grossMargin / s.revenue) * 100) : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Tableau de bord</h1>
          <p className="muted">Vue d’ensemble de la boutique (hors commandes annulées).</p>
        </div>
      </div>

      <div className="kpis">
        <Kpi label="Chiffre d’affaires" value={money(s.revenue)} />
        <Kpi label="Commandes" value={s.orders} sub={`Panier moyen ${money(s.averageOrder)}`} />
        <Kpi label="Marge brute" value={money(s.grossMargin)} sub={`${marginPct} % du CA`} />
        <Kpi label="Clients" value={s.customers} />
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head"><h2>Ventes des 14 derniers jours</h2></div>
          <div className="bars" role="img" aria-label="Chiffre d’affaires par jour">
            {s.days.map((d) => (
              <div className="bar-col" key={d.date} title={`${d.date} : ${money(d.revenue)} (${d.orders} cmd)`}>
                <div className="bar-fill" style={{ height: `${Math.max(2, (d.revenue / max) * 100)}%` }} />
                <span>{Number(d.date.slice(8, 10))}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Commandes par statut</h2></div>
          <ul className="status-list">
            {Object.entries(s.byStatus).map(([k, v]) => (
              <li key={k}><StatusBadge status={k} /><strong>{v}</strong></li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Dernières commandes</h2><Link to="/admin/commandes" className="small">Tout voir →</Link></div>
          {s.recent.length === 0 ? <p className="muted small">Aucune commande pour le moment.</p> : (
            <table className="table compact">
              <tbody>
                {s.recent.map((o) => (
                  <tr key={o._id}>
                    <td><strong>{o.number}</strong><div className="muted tiny">{formatDateTime(o.createdAt)}</div></td>
                    <td>{o.contact.name}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="num">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Top produits</h2><Link to="/admin/produits" className="small">Gérer →</Link></div>
          <table className="table compact">
            <tbody>
              {s.topProducts.map((p) => (
                <tr key={p._id}>
                  <td>{p.emoji} {p.name}</td>
                  <td className="num">{p.sold} vendus</td>
                  <td className="num muted">{money(p.price - p.cost)}/u</td>
                </tr>
              ))}
            </tbody>
          </table>
          {s.lowStock.length > 0 && (
            <div className="alert alert-warn small">
              Stock faible : {s.lowStock.map((p) => `${p.emoji} ${p.name} (${p.stock})`).join(', ')}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <span className="muted small">{label}</span>
      <strong>{value}</strong>
      {sub && <span className="tiny muted">{sub}</span>}
    </div>
  );
}
