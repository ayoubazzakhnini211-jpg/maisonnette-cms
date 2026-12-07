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

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Objets malins pour la maison</p>
            <h1>La maison,<br /><em>en plus simple.</em></h1>
            <p className="hero-lead">
              Des solutions pratiques pour le ménage, le rangement et le confort du quotidien.
              Commandez en une minute, sans créer de compte, et payez à la livraison.
            </p>
            <div className="hero-cta">
              <a href="#produits" className="btn btn-primary btn-lg">Découvrir les best-sellers</a>
              {hero && <Link to={`/produit/${hero.slug}`} className="btn btn-quiet btn-lg">Voir le produit phare <IconArrow size={18} /></Link>}
            </div>
            <ul className="hero-perks">
              <li><IconCash size={18} /> Paiement à la livraison</li>
              <li><IconTruck size={18} /> Livraison {STORE.shippingDays}</li>
              <li><IconReturn size={18} /> Retours {STORE.returnDays} jours</li>
            </ul>
          </div>

          <div className="hero-media">
            {hero ? (
              <Link to={`/produit/${hero.slug}`} className="hero-frame" aria-label={hero.name}>
                <ProductVisual product={hero} size="hero" />
                {discountPct(hero) > 0 && <span className="hero-badge">−{discountPct(hero)} %</span>}
                <div className="hero-card">
                  <span className="hero-card-kicker">Produit phare</span>
                  <strong>{hero.name}</strong>
                  <span className="hero-card-price">
                    {money(hero.price)}
                    {hero.compareAtPrice > hero.price && <s>{money(hero.compareAtPrice)}</s>}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="hero-frame skeleton" />
            )}
          </div>
        </div>
      </section>

      {/* ---------- Réassurance ---------- */}
      <section className="assurance" aria-label="Nos engagements">
        <div className="container assurance-grid">
          <div><IconCash /><span><strong>Paiement à la livraison</strong>Réglez à la réception</span></div>
          <div><IconTruck /><span><strong>Livraison offerte</strong>Dès {money(STORE.freeShippingFrom)} d’achat</span></div>
          <div><IconReturn /><span><strong>Retours {STORE.returnDays} jours</strong>Simple et sans stress</span></div>
          <div><IconBolt /><span><strong>Commande express</strong>Sans création de compte</span></div>
        </div>
      </section>

      {/* ---------- Best-sellers ---------- */}
      <section className="section" id="produits">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">La sélection</p>
              <h2>Nos best-sellers</h2>
            </div>
            <p className="section-sub">
              {products ? `${products.length} produits` : ''} pensés pour gagner du temps chaque jour, de la cuisine à la salle de bain.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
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
              <p className="eyebrow">Simple comme bonjour</p>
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
            <h2>Simplifiez votre quotidien dès aujourd’hui.</h2>
            <p>Livraison offerte dès {money(STORE.freeShippingFrom)} · Paiement à la livraison</p>
          </div>
          <a href="#produits" className="btn btn-light btn-lg">Voir les produits</a>
        </div>
      </section>
    </>
  );
}
