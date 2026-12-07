import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import ProductCard from '../../components/ProductCard.jsx';
import ProductVisual from '../../components/ProductVisual.jsx';
import { IconArrow, IconCash, IconTruck, IconReturn, IconBolt, IconBag, IconPhone, IconBox } from '../../components/Icons.jsx';
import { money, discountPct } from '../../utils.js';
import { STORE, FAQ } from '../../store.js';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const hero = products?.find((p) => p.featured) || products?.[0];
  const featured = (products || []).filter((p) => p.featured).slice(0, 3);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Maison · Rangement · Entretien</p>
            <h1>La maison,<br /><em>en plus simple.</em></h1>
            <p className="hero-lead">
              Des objets utiles et bien pensés pour le ménage, le rangement et le confort du quotidien.
              Commandez en une minute, sans créer de compte.
            </p>
            <div className="hero-cta">
              <a href="#collection" className="btn btn-primary btn-lg">Découvrir la collection</a>
              <a href="#best-sellers" className="btn btn-outline btn-lg">Nos best-sellers</a>
            </div>
            <ul className="hero-perks">
              <li><IconCash size={17} /> Paiement à la livraison</li>
              <li><IconTruck size={17} /> Livraison {STORE.shippingDays}</li>
              <li><IconReturn size={17} /> Retours {STORE.returnDays} jours</li>
            </ul>
          </div>

          <div className="hero-media">
            {hero ? (
              <>
                <Link to={`/produit/${hero.slug}`} className="hero-frame" aria-label={hero.name}>
                  <ProductVisual product={hero} size="hero" eager />
                  {discountPct(hero) > 0 && <span className="hero-badge">−{discountPct(hero)} %</span>}
                </Link>
                <Link to={`/produit/${hero.slug}`} className="hero-caption">
                  <ProductVisual product={hero} size="xs" />
                  <span>
                    <small>Produit phare</small>
                    <strong>{hero.name}</strong>
                  </span>
                  <span className="hero-caption-price">
                    {money(hero.price)}
                    {hero.compareAtPrice > hero.price && <s>{money(hero.compareAtPrice)}</s>}
                  </span>
                </Link>
              </>
            ) : (
              <div className="hero-frame skeleton" />
            )}
            <p className="hero-rail" aria-hidden="true">Ménage · Rangement · Cuisine · Salle de bain · Confort</p>
          </div>
        </div>
      </section>

      {/* ---------- Réassurance ---------- */}
      <section className="assurance" aria-label="Nos engagements">
        <div className="container assurance-grid">
          <div><IconCash /><span><strong>Paiement à la livraison</strong>Réglez à la réception</span></div>
          <div><IconTruck /><span><strong>Livraison offerte</strong>Dès {money(STORE.freeShippingFrom)} d’achat</span></div>
          <div><IconReturn /><span><strong>Retours {STORE.returnDays} jours</strong>Simples et sans frais cachés</span></div>
          <div><IconBolt /><span><strong>Commande express</strong>Sans création de compte</span></div>
        </div>
      </section>

      {error && <div className="container"><div className="alert alert-error">{error}</div></div>}

      {/* ---------- Best-sellers (sélection éditoriale) ---------- */}
      {(featured.length > 0 || !products) && (
        <section className="section" id="best-sellers">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Les incontournables</p>
                <h2>Nos best-sellers</h2>
              </div>
              <p className="section-sub">Une sélection de nos produits phares, pensés pour le quotidien.</p>
            </div>
            <div className="feature-grid">
              {!products && Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton feature-skeleton" />)}
              {featured.map((p) => <ProductCard key={p._id} product={p} variant="feature" />)}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Collection complète ---------- */}
      <section className="section section-top-0" id="collection">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">La collection</p>
              <h2>Tout pour une maison plus simple</h2>
            </div>
            <p className="section-sub">{products ? `${products.length} produits` : 'Nos produits'}, de la cuisine à la salle de bain.</p>
          </div>
          <div className="product-grid">
            {!products && !error && Array.from({ length: 8 }).map((_, i) => <div key={i} className="product-card skeleton-card"><div className="skeleton" /></div>)}
            {products?.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section className="section section-tint" id="comment">
        <div className="container">
          <div className="section-head center-head">
            <div>
              <p className="eyebrow">Simple, du début à la fin</p>
              <h2>Comment ça marche</h2>
            </div>
          </div>
          <ol className="steps-row">
            <li>
              <span className="step-icon"><IconBag /></span>
              <h3>Choisissez</h3>
              <p>Cliquez sur « Acheter » : pas de compte à créer, vous arrivez directement au récapitulatif.</p>
            </li>
            <li>
              <span className="step-icon"><IconPhone /></span>
              <h3>Commandez en une minute</h3>
              <p>Indiquez votre adresse et votre téléphone, puis payez par carte ou à la livraison.</p>
            </li>
            <li>
              <span className="step-icon"><IconBox /></span>
              <h3>Recevez chez vous</h3>
              <p>Le livreur vous appelle avant de passer. Livraison en {STORE.shippingDays}.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section" id="faq">
        <div className="container faq-grid">
          <div>
            <p className="eyebrow">Une question ?</p>
            <h2>Questions fréquentes</h2>
            <p className="section-sub">Tout ce qu’il faut savoir avant de commander.</p>
          </div>
          <div className="faq-list">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}<span className="faq-sign" aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Appel final ---------- */}
      <section className="container">
        <div className="cta-band">
          <div>
            <p className="eyebrow eyebrow-light">Maisonnette</p>
            <h2>Simplifiez votre quotidien, dès aujourd’hui.</h2>
            <p>Livraison offerte dès {money(STORE.freeShippingFrom)} · Paiement à la livraison</p>
          </div>
          <a href="#collection" className="btn btn-light btn-lg">Découvrir la collection <IconArrow size={18} /></a>
        </div>
      </section>
    </>
  );
}
