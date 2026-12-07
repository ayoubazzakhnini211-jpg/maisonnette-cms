import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import ProductCard from '../../components/ProductCard.jsx';
import ProductVisual from '../../components/ProductVisual.jsx';
import { Link } from 'react-router-dom';
import { money } from '../../utils.js';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const hero = products?.find((p) => p.featured) || products?.[0];

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Nouveautés maison</span>
            <h1>La maison, <em>en plus simple.</em></h1>
            <p className="lead">Des objets malins qui règlent les petites corvées du quotidien. Commandez en 1 minute, sans créer de compte.</p>
            <div className="hero-cta">
              <a href="#produits" className="btn btn-primary btn-lg">Voir les produits</a>
              {hero && <Link to={`/produit/${hero.slug}`} className="btn btn-ghost btn-lg">Le best-seller</Link>}
            </div>
            <ul className="trust">
              <li>💵 Paiement à la livraison</li>
              <li>🚚 Livraison 3–7 jours</li>
              <li>↩️ Retours 30 jours</li>
            </ul>
          </div>
          {hero && (
            <Link to={`/produit/${hero.slug}`} className="hero-visual">
              <ProductVisual product={hero} size="lg" />
              <div className="hero-tag">
                <strong>{hero.name}</strong>
                <span>{money(hero.price)} {hero.compareAtPrice > hero.price && <s>{money(hero.compareAtPrice)}</s>}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="container section" id="produits">
        <div className="section-head">
          <h2>Nos best-sellers</h2>
          <p className="muted">Choisis et testés pour leur effet « waouh » dès la première utilisation.</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {!products && !error && (
          <div className="grid">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="card skeleton" />)}</div>
        )}
        {products && (
          <div className="grid">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        )}
      </section>

      <section className="container section perks">
        <div><span>🔒</span><h3>Paiement sécurisé</h3><p className="muted small">Carte bancaire ou paiement à la livraison.</p></div>
        <div><span>⚡</span><h3>Achat express</h3><p className="muted small">Pas de compte obligatoire : 1 minute pour commander.</p></div>
        <div><span>💬</span><h3>Service client</h3><p className="muted small">Une vraie personne vous répond sous 24 h.</p></div>
      </section>
    </>
  );
}
