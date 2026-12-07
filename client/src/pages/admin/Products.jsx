import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import ProductVisual from '../../components/ProductVisual.jsx';
import { money } from '../../utils.js';

const BLANK = {
  name: '', tagline: '', description: '', highlights: [], price: '', compareAtPrice: '', cost: '',
  bundle: { qty: '', price: '' }, image: '', emoji: '📦', accent: '#e8efe9', stock: 100, active: true, featured: false,
};

export default function Products() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/admin/products', { as: 'admin' }).then(setProducts).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function toggle(p, field) {
    const updated = await api(`/admin/products/${p._id}`, { method: 'PUT', body: { [field]: !p[field] }, as: 'admin' });
    setProducts((l) => l.map((x) => (x._id === updated._id ? updated : x)));
  }

  async function remove(p) {
    if (!window.confirm(`Supprimer définitivement « ${p.name} » ? Cette action est irréversible.`)) return;
    await api(`/admin/products/${p._id}`, { method: 'DELETE', as: 'admin' });
    setProducts((l) => l.filter((x) => x._id !== p._id));
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Produits</h1><p className="muted">{products ? `${products.length} produit(s)` : '…'}</p></div>
        <button className="btn btn-primary" onClick={() => setEditing(BLANK)}>+ Nouveau produit</button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Produit</th><th className="num">Prix</th><th className="num">Achat</th><th className="num">Marge</th><th className="num">Stock</th><th className="num">Vendus</th><th>En ligne</th><th></th></tr>
            </thead>
            <tbody>
              {products?.map((p) => {
                const margin = p.price - (p.cost || 0);
                return (
                  <tr key={p._id}>
                    <td>
                      <div className="who">
                        <ProductVisual product={p} size="xs" />
                        <div><strong>{p.name}</strong>{p.featured && <span className="status status-brand tiny">vedette</span>}<div className="muted tiny clamp-1">{p.tagline}</div></div>
                      </div>
                    </td>
                    <td className="num">{money(p.price)}</td>
                    <td className="num muted">{money(p.cost)}</td>
                    <td className="num"><strong>{money(margin)}</strong><div className="tiny muted">{p.price ? Math.round((margin / p.price) * 100) : 0} %</div></td>
                    <td className={`num ${p.stock < 10 ? 'bad' : ''}`}>{p.stock}</td>
                    <td className="num">{p.sold}</td>
                    <td><button className={`switch ${p.active ? 'on' : ''}`} onClick={() => toggle(p, 'active')} aria-label={p.active ? 'Masquer' : 'Publier'} /></td>
                    <td className="actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(p)}>Modifier</button>
                      <button className="btn btn-flat btn-sm bad" onClick={() => remove(p)}>Supprimer</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <ProductForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setProducts((l) => (l.some((x) => x._id === saved._id) ? l.map((x) => (x._id === saved._id ? saved : x)) : [...l, saved]));
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function ProductForm({ initial, onClose, onSaved }) {
  const [p, setP] = useState({
    ...BLANK,
    ...initial,
    bundle: { qty: initial.bundle?.qty || '', price: initial.bundle?.price || '' },
    highlightsText: (initial.highlights || []).join('\n'),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

  async function save(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const body = {
      name: p.name, tagline: p.tagline, description: p.description, image: p.image.trim(), emoji: p.emoji, accent: p.accent,
      highlights: p.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      price: num(p.price), compareAtPrice: num(p.compareAtPrice), cost: num(p.cost) ?? 0, stock: num(p.stock) ?? 0,
      active: p.active, featured: p.featured,
      bundle: p.bundle.qty && p.bundle.price ? { qty: num(p.bundle.qty), price: num(p.bundle.price) } : { qty: null, price: null },
    };
    try {
      const saved = initial._id
        ? await api(`/admin/products/${initial._id}`, { method: 'PUT', body, as: 'admin' })
        : await api('/admin/products', { method: 'POST', body, as: 'admin' });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const margin = (Number(p.price) || 0) - (Number(p.cost) || 0);

  return (
    <div className="modal-scrim" onClick={onClose}>
      <form className="modal modal-lg" onClick={(e) => e.stopPropagation()} onSubmit={save} role="dialog" aria-label="Produit">
        <div className="modal-head">
          <h2>{initial._id ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button type="button" className="btn btn-icon btn-flat" onClick={onClose} aria-label="Fermer">✕</button>
        </div>
        <div className="modal-body form-grid">
          <div className="form-main">
            <label className="field"><span className="field-label">Nom *</span><input value={p.name} onChange={set('name')} required /></label>
            <label className="field"><span className="field-label">Accroche</span><input value={p.tagline} onChange={set('tagline')} placeholder="Le bénéfice client en une phrase" /></label>
            <label className="field"><span className="field-label">Description</span><textarea rows="4" value={p.description} onChange={set('description')} /></label>
            <label className="field"><span className="field-label">Points forts (un par ligne)</span><textarea rows="4" value={p.highlightsText} onChange={set('highlightsText')} /></label>
            <div className="three">
              <label className="field"><span className="field-label">Prix de vente * ($)</span><input type="number" step="0.01" min="0" value={p.price} onChange={set('price')} required /></label>
              <label className="field"><span className="field-label">Prix barré ($)</span><input type="number" step="0.01" min="0" value={p.compareAtPrice ?? ''} onChange={set('compareAtPrice')} /></label>
              <label className="field"><span className="field-label">Prix d’achat ($)</span><input type="number" step="0.01" min="0" value={p.cost} onChange={set('cost')} /></label>
            </div>
            <div className="three">
              <label className="field"><span className="field-label">Offre lot : quantité</span><input type="number" min="2" value={p.bundle.qty} onChange={(e) => setP({ ...p, bundle: { ...p.bundle, qty: e.target.value } })} placeholder="ex. 2" /></label>
              <label className="field"><span className="field-label">Prix du lot ($)</span><input type="number" step="0.01" min="0" value={p.bundle.price} onChange={(e) => setP({ ...p, bundle: { ...p.bundle, price: e.target.value } })} placeholder="ex. 39" /></label>
              <label className="field"><span className="field-label">Stock</span><input type="number" min="0" value={p.stock} onChange={set('stock')} /></label>
            </div>
            <p className="small muted">Marge brute unitaire : <strong>{money(margin)}</strong></p>
          </div>
          <div className="form-side">
            <ProductVisual product={p} size="md" />
            <label className="field"><span className="field-label">URL de l’image</span><input type="url" value={p.image} onChange={set('image')} placeholder="https://…" /></label>
            <div className="two">
              <label className="field"><span className="field-label">Pictogramme</span><input value={p.emoji} onChange={set('emoji')} maxLength={4} /></label>
              <label className="field"><span className="field-label">Couleur de fond</span><input type="color" value={p.accent} onChange={set('accent')} /></label>
            </div>
            <label className="check"><input type="checkbox" checked={p.active} onChange={set('active')} /> En ligne sur la boutique</label>
            <label className="check"><input type="checkbox" checked={p.featured} onChange={set('featured')} /> Mettre en vedette</label>
          </div>
        </div>
        {error && <div className="alert alert-error modal-alert">{error}</div>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
        </div>
      </form>
    </div>
  );
}
