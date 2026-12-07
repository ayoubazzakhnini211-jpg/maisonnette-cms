import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { SourceTag } from '../../sources.jsx';
import { money, formatDateTime } from '../../utils.js';

const STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (q) params.set('q', q);
      api(`/admin/orders?${params}`, { as: 'admin' }).then(setOrders).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [status, q]);

  async function update(order, patch) {
    try {
      const updated = await api(`/admin/orders/${order._id}`, { method: 'PATCH', body: patch, as: 'admin' });
      setOrders((list) => list.map((o) => (o._id === updated._id ? updated : o)));
      setSelected(updated);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Commandes</h1><p className="muted">{orders ? `${orders.length} commande(s)` : '…'}</p></div>
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Rechercher : n°, nom, email, téléphone" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          <button className={!status ? 'chip active' : 'chip'} onClick={() => setStatus('')}>Toutes</button>
          {STATUSES.map((s) => <button key={s} className={status === s ? 'chip active' : 'chip'} onClick={() => setStatus(s)}>{s}</button>)}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Commande</th><th>Client</th><th>Source</th><th>Articles</th><th>Paiement</th><th>Statut</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {orders?.length === 0 && <tr><td colSpan="7" className="muted center">Aucune commande.</td></tr>}
              {orders?.map((o) => (
                <tr key={o._id} className="clickable" onClick={() => setSelected(o)}>
                  <td><strong>{o.number}</strong><div className="muted tiny">{formatDateTime(o.createdAt)}</div></td>
                  <td>{o.contact.name}<div className="muted tiny">{o.shippingAddress.city}</div></td>
                  <td className="small"><SourceTag source={o.attribution?.source} /></td>
                  <td className="small">{o.items.reduce((s, i) => s + i.qty, 0)} art.</td>
                  <td className="small">{o.payment.method === 'card' ? 'Carte' : 'À la livraison'}<div><StatusBadge status={o.payment.status} /></div></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="num"><strong>{money(o.total)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal-scrim" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Commande ${selected.number}`}>
            <div className="modal-head">
              <div><h2>{selected.number}</h2><span className="muted small">{formatDateTime(selected.createdAt)}</span></div>
              <button className="btn btn-icon btn-flat" onClick={() => setSelected(null)} aria-label="Fermer">✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div>
                  <h4>Client</h4>
                  <p>{selected.contact.name}<br /><a href={`mailto:${selected.contact.email}`}>{selected.contact.email}</a><br /><a href={`tel:${selected.contact.phone}`}>{selected.contact.phone}</a></p>
                </div>
                <div>
                  <h4>Livraison</h4>
                  <p>{selected.shippingAddress.line}<br />{selected.shippingAddress.zip} {selected.shippingAddress.city}<br />{selected.shippingAddress.country}</p>
                </div>
                <div>
                  <h4>Paiement</h4>
                  <p>{selected.payment.method === 'card' ? `Carte ${selected.payment.brand || ''} •••• ${selected.payment.last4}` : 'À la livraison (espèces)'}<br /><StatusBadge status={selected.payment.status} /></p>
                </div>
                <div>
                  <h4>Provenance</h4>
                  <p><SourceTag source={selected.attribution?.source} />
                    {selected.attribution?.medium && <><br /><span className="muted small">{selected.attribution.medium}</span></>}
                    {selected.attribution?.campaign && <><br /><span className="muted small">Campagne : {selected.attribution.campaign}</span></>}
                  </p>
                </div>
              </div>

              <table className="table compact">
                <tbody>
                  {selected.items.map((i, idx) => (
                    <tr key={idx}><td>{i.emoji} {i.name}</td><td className="num">× {i.qty}</td><td className="num">{money(i.lineTotal)}</td></tr>
                  ))}
                  {selected.discount > 0 && <tr><td colSpan="2" className="muted">Remise lot</td><td className="num">−{money(selected.discount)}</td></tr>}
                  <tr><td colSpan="2" className="muted">Livraison</td><td className="num">{selected.shippingFee ? money(selected.shippingFee) : 'Offerte'}</td></tr>
                  <tr><td colSpan="2"><strong>Total</strong></td><td className="num"><strong>{money(selected.total)}</strong></td></tr>
                </tbody>
              </table>

              <h4>Changer le statut</h4>
              <div className="chips">
                {STATUSES.map((s) => (
                  <button key={s} className={selected.status === s ? 'chip active' : 'chip'} onClick={() => selected.status !== s && update(selected, { status: s })}>{s}</button>
                ))}
              </div>
              {selected.payment.method === 'cod' && selected.payment.status !== 'payé' && (
                <p className="tiny muted">Le paiement à la livraison passe automatiquement à « payé » quand la commande est livrée.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
