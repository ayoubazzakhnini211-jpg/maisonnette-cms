import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api.js';
import { useCart } from '../../context/CartContext.jsx';
import ProductVisual from '../../components/ProductVisual.jsx';
import QtyStepper from '../../components/QtyStepper.jsx';
import { IconCash, IconTruck, IconReturn, IconCheck } from '../../components/Icons.jsx';
import { money, discountPct, linePrice } from '../../utils.js';
import { STORE } from '../../store.js';

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const { add, setOpen } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setProduct(null);
    setError('');
    setQty(1);
    api(`/products/${slug}`).then(setProduct).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="container section"><div className="alert alert-error">{error}</div><Link to="/" className="text-link">← Retour à la boutique</Link></div>;
  if (!product) return <div className="container section"><div className="pdp"><div className="skeleton pdp-skeleton" /><div /></div></div>;

  const pct = discountPct(product);
  const soldOut = product.stock <= 0;
  const total = linePrice(product, qty);
  const buy = () => { add(product, qty); navigate('/paiement'); };

  return (
    <div className="container pdp-page">
      <nav className="crumbs" aria-label="Fil d’Ariane">
        <Link to="/">Accueil</Link><span>/</span><Link to="/#collection">Collection</Link><span>/</span><span aria-current="page">{product.name}</span>
      </nav>

      <div className="pdp">
        <div className="pdp-media">
          <ProductVisual product={product} size="xl" eager />
          {pct > 0 && <span className="badge badge-sale pdp-badge">−{pct} %</span>}
        </div>

        <div className="pdp-info">
          <h1>{product.name}</h1>
          <p className="pdp-tagline">{product.tagline}</p>

          <div className="price-row big">
            <span className="price">{money(product.price)}</span>
            {product.compareAtPrice > product.price && <s className="compare">{money(product.compareAtPrice)}</s>}
            {pct > 0 && <span className="save">Économisez {money(product.compareAtPrice - product.price)}</span>}
          </div>

          {product.bundle?.qty && (
            <div className="bundle-pick" role="radiogroup" aria-label="Quantité">
              <button className={qty < product.bundle.qty ? 'active' : ''} onClick={() => setQty(1)} role="radio" aria-checked={qty < product.bundle.qty}>
                <strong>1 unité</strong><span>{money(product.price)}</span>
              </button>
              <button className={qty >= product.bundle.qty ? 'active' : ''} onClick={() => setQty(product.bundle.qty)} role="radio" aria-checked={qty >= product.bundle.qty}>
                <strong>Lot de {product.bundle.qty}</strong>
                <span>{money(product.bundle.price)} <em>· {money(product.bundle.price / product.bundle.qty)} / unité</em></span>
              </button>
            </div>
          )}

          {product.highlights?.length > 0 && (
            <ul className="checks">{product.highlights.map((h) => <li key={h}><IconCheck size={16} />{h}</li>)}</ul>
          )}

          <div className="buy-box">
            <QtyStepper value={qty} min={1} onChange={setQty} />
            <button className="btn btn-primary btn-lg grow" disabled={soldOut} onClick={buy}>
              {soldOut ? 'Épuisé' : `Acheter · ${money(total)}`}
            </button>
          </div>
          <button className="btn btn-ghost btn-block btn-lg" disabled={soldOut} onClick={() => { add(product, qty); setOpen(true); }}>Ajouter au panier</button>

          <p className={`stock ${product.stock < 20 ? 'low' : ''}`}>
            <span className="dot" />
            {soldOut ? 'Rupture de stock' : product.stock < 20 ? `Plus que ${product.stock} en stock` : 'En stock'}
          </p>

          <ul className="pdp-perks">
            <li><IconCash size={18} /><span><strong>Paiement à la livraison</strong> ou par carte</span></li>
            <li><IconTruck size={18} /><span><strong>Livraison {STORE.shippingDays}</strong>, offerte dès {money(STORE.freeShippingFrom)}</span></li>
            <li><IconReturn size={18} /><span><strong>Retours sous {STORE.returnDays} jours</strong></span></li>
          </ul>

          <div className="pdp-accordion">
            <details open>
              <summary>Description<span className="faq-sign" aria-hidden="true" /></summary>
              <p>{product.description}</p>
            </details>
            <details>
              <summary>Livraison et retours<span className="faq-sign" aria-hidden="true" /></summary>
              <p>
                Expédition après confirmation de votre commande, livraison en {STORE.shippingDays}. Le livreur vous appelle avant de passer.
                Livraison offerte dès {money(STORE.freeShippingFrom)} d’achat. Vous disposez de {STORE.returnDays} jours après réception pour retourner un produit.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* Barre d'achat fixe sur mobile */}
      {!soldOut && (
        <div className="sticky-buy">
          <div>
            <strong>{product.name}</strong>
            <span>{money(total)}</span>
          </div>
          <button className="btn btn-primary" onClick={buy}>Acheter</button>
        </div>
      )}
    </div>
  );
}
