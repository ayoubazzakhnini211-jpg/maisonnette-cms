import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ProductVisual from './ProductVisual.jsx';
import { IconPlus } from './Icons.jsx';
import { money, discountPct } from '../utils.js';

export default function ProductCard({ product, variant }) {
  const { add, setOpen } = useCart();
  const navigate = useNavigate();
  const pct = discountPct(product);
  const soldOut = product.stock <= 0;
  const url = `/produit/${product.slug}`;

  // Achat rapide : ajout au panier puis paiement direct, sans compte
  const buyNow = () => { add(product, 1); navigate('/paiement'); };
  const quickAdd = () => { add(product, 1); setOpen(true); };

  return (
    <article className={`product-card ${variant === 'feature' ? 'product-card-feature' : ''}`}>
      <div className="product-media">
        <Link to={url} tabIndex={-1} aria-hidden="true">
          <ProductVisual product={product} size={variant === 'feature' ? 'lg' : 'md'} />
        </Link>
        <div className="product-badges">
          {soldOut ? <span className="badge">Épuisé</span> : pct > 0 && <span className="badge">−{pct} %</span>}
          {product.bundle?.qty && <span className="badge badge-soft">Lot de {product.bundle.qty} : {money(product.bundle.price)}</span>}
        </div>
        {!soldOut && (
          <button className="quick-add" onClick={quickAdd} aria-label={`Ajouter ${product.name} au panier`}>
            <IconPlus size={15} /> Ajouter au panier
          </button>
        )}
      </div>

      <div className="product-info">
        <h3><Link to={url}>{product.name}</Link></h3>
        {variant === 'feature' && <p className="product-tagline">{product.tagline}</p>}
        <div className="product-foot">
          <div className="price-row">
            <span className="price">{money(product.price)}</span>
            {product.compareAtPrice > product.price && <s className="compare">{money(product.compareAtPrice)}</s>}
          </div>
          <button className="btn btn-outline btn-xs" onClick={buyNow} disabled={soldOut}>Acheter</button>
        </div>
      </div>
    </article>
  );
}
