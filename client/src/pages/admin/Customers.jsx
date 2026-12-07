import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { money, formatDate } from '../../utils.js';

export default function Customers() {
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`, { as: 'admin' }).then(setList).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const open = (c) => api(`/admin/customers/${c._id}`, { as: 'admin' }).then(setDetail).catch((e) => setError(e.message));

  return (
    <>
      <div className="page-head">
        <div><h1>Clients</h1><p className="muted">{list ? `${list.length} client(s)` : '…'} · comptes Google et acheteurs invités</p></div>
      </div>
      <div className="toolbar">
        <input className="search" placeholder="Rechercher : nom, email, téléphone" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Client</th><th>Type</th><th>Téléphone</th><th className="num">Commandes</th><th className="num">Total dépensé</th><th>Depuis</th></tr></thead>
            <tbody>
              {list?.length === 0 && <tr><td colSpan="6" className="muted center">Aucun client.</td></tr>}
              {list?.map((c) => (
                <tr key={c._id} className="clickable" onClick={() => open(c)}>
                  <td>
                    <div className="who">
                      {c.avatar ? <img src={c.avatar} alt="" referrerPolicy="no-referrer" /> : <span className="avatar-fallback">{(c.name || c.email)[0].toUpperCase()}</span>}
                      <div><strong>{c.name || '—'}</strong><div className="muted tiny">{c.email}</div></div>
                    </div>
                  </td>
                  <td>{c.isGuest ? <span className="status status-info">invité</span> : <span className="status status-ok">Google</span>}</td>
                  <td className="small">{c.phone || '—'}</td>
                  <td className="num">{c.ordersCount}</td>
                  <td className="num"><strong>{money(c.totalSpent)}</strong></td>
                  <td className="small muted">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="modal-scrim" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={detail.customer.name}>
            <div className="modal-head">
              <div><h2>{detail.customer.name || detail.customer.email}</h2><span className="muted small">{detail.customer.email}</span></div>
              <button className="btn btn-icon btn-flat" onClick={() => setDetail(null)} aria-label="Fermer">✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div><h4>Téléphone</h4><p>{detail.customer.phone || '—'}</p></div>
                <div><h4>Adresse</h4><p>{detail.customer.address?.line ? <>{detail.customer.address.line}<br />{detail.customer.address.zip} {detail.customer.address.city}</> : '—'}</p></div>
                <div><h4>Valeur client</h4><p><strong>{money(detail.customer.totalSpent)}</strong><br />{detail.customer.ordersCount} commande(s)</p></div>
              </div>
              <h4>Historique</h4>
              <table className="table compact">
                <tbody>
                  {detail.orders.map((o) => (
                    <tr key={o._id}><td><strong>{o.number}</strong></td><td className="small muted">{formatDate(o.createdAt)}</td><td><StatusBadge status={o.status} /></td><td className="num">{money(o.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
