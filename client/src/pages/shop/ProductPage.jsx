import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api.js';
import { useCart } from '../../context/CartContext.jsx';
import ProductVisual from '../../components/ProductVisual.jsx';
import QtyStepper from '../../components/QtyStepper.jsx';
import { money, discountPct, linePrice } from '../../utils.js';

export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const { add, setOpen } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setProduct(null);
    setQty(1);
    api(`/products/${slug}`).then(setProduct).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="container section"><div className="alert alert-error">{error}</div><Link to="/">← Retour à la boutique</Link></div>;
  if (!product) return <div className="container section"><div className="card skeleton tall" /></div>;

  const pct = discountPct(product);
  const soldOut = product.stock <= 0;
  const total = linePrice(product, qty);

  return (
    <div className="container section">
      <Link to="/" className="muted small back">← Tous les produits</Link>
      <div className="pdp">
        <div className="pdp-media">
          <ProductVisual product={product} size="xl" />
          {pct > 0 && <span className="badge badge-sale">−{pct} %</span>}
        </div>
        <div className="pdp-info">
          <h1>{product.name}</h1>
          <p className="lead">{product.tagline}</p>
          <div className="price-row big">
            <span className="price">{money(product.price)}</span>
            {product.compareAtPrice > product.price && <s className="muted">{money(product.compareAtPrice)}</s>}
            {pct > 0 && <span className="save">Vous économisez {money(product.compareAtPrice - product.price)}</span>}
          </div>

          {product.bundle?.qty && (
            <div className="bundle-pick">
              <button className={qty < product.bundle.qty ? 'active' : ''} onClick={() => setQty(1)}>
                <strong>1 unité</strong><span>{money(product.price)}</span>
              </button>
              <button className={qty >= product.bundle.qty ? 'active' : ''} onClick={() => setQty(product.bundle.qty)}>
                <span className="pill">Le plus choisi</span>
                <strong>Lot de {product.bundle.qty}</strong><span>{money(product.bundle.price)}</span>
              </button>
            </div>
          )}

          <ul className="checks">{product.highlights?.map((h) => <li key={h}>{h}</li>)}</ul>

          <div className="buy-box">
            <QtyStepper value={qty} min={1} onChange={setQty} />
            <button className="btn btn-primary btn-lg grow" disabled={soldOut} onClick={() => { add(product, qty); navigate('/paiement'); }}>
              {soldOut ? 'Épuisé' : `Acheter · ${money(total)}`}
            </button>
          </div>
          <button className="btn btn-ghost btn-block" disabled={soldOut} onClick={() => { add(product, qty); setOpen(true); }}>Ajouter au panier</button>
          <p className="small muted stock">{soldOut ? 'Rupture de stock' : product.stock < 20 ? `🔥 Plus que ${product.stock} en stock` : '✅ En stock, expédié sous 24 h'}</p>

          <div className="pdp-desc">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>
          <ul className="trust small">
            <li>🔒 Paiement sécurisé</li><li>🚚 Livraison 3–7 jours</li><li>↩️ Satisfait ou remboursé 30 jours</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
