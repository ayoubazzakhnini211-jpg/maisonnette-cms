import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api.js';
import { money } from '../../utils.js';
import { SOURCE_META, sourceMeta, SourceTag } from '../../sources.jsx';

const PERIODS = [
  [7, '7 jours'],
  [30, '30 jours'],
  [90, '90 jours'],
  [365, '12 mois'],
];
const pct = (n) => `${(n * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;

export default function Sources() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    api(`/admin/sources?days=${days}`, { as: 'admin' }).then(setData).catch((e) => setError(e.message));
  }, [days]);

  const maxRevenue = Math.max(1, ...(data?.sources.map((s) => s.revenue) || [0]));
  const maxVisits = Math.max(1, ...(data?.sources.map((s) => s.visits) || [0]));
  const mobile = data?.devices.mobile || 0;
  const desktop = data?.devices.desktop || 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Sources de trafic</h1>
          <p className="muted">D’où viennent vos visiteurs et quelles plateformes génèrent des ventes.</p>
        </div>
        <div className="chips">
          {PERIODS.map(([d, l]) => <button key={d} className={days === d ? 'chip active' : 'chip'} onClick={() => setDays(d)}>{l}</button>)}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <div className="admin-loading">Chargement…</div>}

      {data && (
        <>
          <div className="kpis">
            <Kpi label="Visites" value={data.totals.visits.toLocaleString('fr-FR')} sub={`${mobile + desktop ? Math.round((mobile / (mobile + desktop)) * 100) : 0} % sur mobile`} />
            <Kpi label="Commandes" value={data.totals.orders} />
            <Kpi label="Taux de conversion" value={data.totals.visits ? pct(data.totals.orders / data.totals.visits) : '—'} sub="commandes / visites" />
            <Kpi label="Chiffre d’affaires" value={money(data.totals.revenue)} />
          </div>

          <section className="panel no-pad">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Source</th><th>Visites</th><th className="num">Commandes</th><th className="num">Conversion</th><th>Chiffre d’affaires</th></tr>
                </thead>
                <tbody>
                  {data.sources.length === 0 && (
                    <tr><td colSpan="5" className="muted center">Pas encore de visites sur cette période. Partagez vos liens trackés ci-dessous.</td></tr>
                  )}
                  {data.sources.map((s) => {
                    const m = sourceMeta(s.source);
                    return (
                      <tr key={s.source}>
                        <td><SourceTag source={s.source} /></td>
                        <td className="cell-bar">
                          <span className="mini-bar"><span style={{ width: `${(s.visits / maxVisits) * 100}%`, background: m.color }} /></span>
                          <span className="num">{s.visits}</span>
                        </td>
                        <td className="num">{s.orders}</td>
                        <td className="num">{s.visits ? pct(s.conversion) : '—'}</td>
                        <td className="cell-bar">
                          <span className="mini-bar"><span style={{ width: `${(s.revenue / maxRevenue) * 100}%`, background: m.color }} /></span>
                          <strong className="num">{money(s.revenue)}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="dash-grid" style={{ marginTop: 16 }}>
            <LinkBuilder />
            <section className="panel">
              <div className="panel-head"><h2>Meilleures campagnes</h2></div>
              {data.campaigns.length === 0 ? (
                <p className="muted small">Aucune vente liée à une campagne pour l’instant. Ajoutez un nom de campagne à vos liens pour comparer vos publications.</p>
              ) : (
                <table className="table compact">
                  <tbody>
                    {data.campaigns.map((c, i) => (
                      <tr key={i}>
                        <td><strong>{c.campaign}</strong><div><SourceTag source={c.source} />{c.medium && <span className="muted tiny"> · {c.medium}</span>}</div></td>
                        <td className="num">{c.orders} cmd</td>
                        <td className="num"><strong>{money(c.revenue)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}

/** Générateur de liens trackés à mettre en bio Instagram, sous une vidéo TikTok, etc. */
function LinkBuilder() {
  const [products, setProducts] = useState([]);
  const [source, setSource] = useState('instagram');
  const [medium, setMedium] = useState('bio');
  const [campaign, setCampaign] = useState('');
  const [page, setPage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { api('/products').then(setProducts).catch(() => {}); }, []);

  const url = useMemo(() => {
    const u = new URL(page ? `/produit/${page}` : '/', window.location.origin);
    u.searchParams.set('utm_source', source);
    if (medium) u.searchParams.set('utm_medium', medium);
    const c = campaign.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (c) u.searchParams.set('utm_campaign', c);
    return u.toString();
  }, [source, medium, campaign, page]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* presse-papiers refusé */ }
  };

  const choices = Object.entries(SOURCE_META).filter(([k]) => !['direct', 'autre'].includes(k));

  return (
    <section className="panel">
      <div className="panel-head"><h2>Créer un lien tracké</h2></div>
      <p className="muted small">Utilisez ce lien dans votre bio, vos stories ou vos publicités : chaque visite et chaque vente sera rattachée à la bonne plateforme.</p>
      <div className="two">
        <label className="field"><span className="field-label">Plateforme</span>
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            {choices.map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
          </select>
        </label>
        <label className="field"><span className="field-label">Emplacement</span>
          <select value={medium} onChange={(e) => setMedium(e.target.value)}>
            <option value="bio">Lien en bio</option>
            <option value="story">Story</option>
            <option value="post">Publication / vidéo</option>
            <option value="pub">Publicité payante</option>
            <option value="influence">Influenceur</option>
            <option value="message">Message privé</option>
          </select>
        </label>
      </div>
      <div className="two">
        <label className="field"><span className="field-label">Page</span>
          <select value={page} onChange={(e) => setPage(e.target.value)}>
            <option value="">Accueil de la boutique</option>
            {products.map((p) => <option key={p._id} value={p.slug}>{p.name}</option>)}
          </select>
        </label>
        <label className="field"><span className="field-label">Nom de campagne (facultatif)</span>
          <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="ex. promo noël" />
        </label>
      </div>
      <div className="link-out">
        <code>{url}</code>
        <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? 'Copié ✓' : 'Copier'}</button>
      </div>
    </section>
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
