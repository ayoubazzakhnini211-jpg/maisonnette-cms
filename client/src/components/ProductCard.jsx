import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ProductVisual from './ProductVisual.jsx';
import { money, discountPct } from '../utils.js';

export default function ProductCard({ product }) {
  const { add, setOpen } = useCart();
  const navigate = useNavigate();
  const pct = discountPct(product);
  const soldOut = product.stock <= 0;

  // Achat rapide : on ajoute au panier et on va directement au paiement, sans compte.
  const buyNow = () => {
    add(product, 1);
    navigate('/paiement');
  };

  return (
    <article className="card product-card">
      <Link to={`/produit/${product.slug}`} className="product-card-link">
        <ProductVisual product={product} />
        {pct > 0 && <span className="badge badge-sale">−{pct} %</span>}
        {product.bundle?.qty && <span className="badge badge-bundle">Lot de {product.bundle.qty} : {money(product.bundle.price)}</span>}
      </Link>
      <div className="product-card-body">
        <Link to={`/produit/${product.slug}`}><h3>{product.name}</h3></Link>
        <p className="muted small clamp-2">{product.tagline}</p>
        <div className="price-row">
          <span className="price">{money(product.price)}</span>
          {product.compareAtPrice > product.price && <s className="muted">{money(product.compareAtPrice)}</s>}
        </div>
        <div className="card-actions">
          <button className="btn btn-primary" onClick={buyNow} disabled={soldOut}>{soldOut ? 'Épuisé' : 'Acheter'}</button>
          <button className="btn btn-icon" onClick={() => { add(product, 1); setOpen(true); }} disabled={soldOut} aria-label={`Ajouter ${product.name} au panier`} title="Ajouter au panier">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
        </div>
      </div>
    </article>
  );
}
