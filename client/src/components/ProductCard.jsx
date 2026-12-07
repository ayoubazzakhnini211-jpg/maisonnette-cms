import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ProductVisual from './ProductVisual.jsx';
import { IconPlus } from './Icons.jsx';
import { money, discountPct } from '../utils.js';

export default function ProductCard({ product }) {
  const { add, setOpen } = useCart();
  const navigate = useNavigate();
  const pct = discountPct(product);
  const soldOut = product.stock <= 0;

  // Achat rapide : ajout au panier puis paiement direct, sans compte
  const buyNow = () => {
    add(product, 1);
    navigate('/paiement');
  };
  const quickAdd = () => {
    add(product, 1);
    setOpen(true);
  };

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/produit/${product.slug}`} tabIndex={-1} aria-hidden="true">
          <ProductVisual product={product} />
        </Link>
        <div className="product-badges">
          {pct > 0 && <span className="badge badge-sale">−{pct} %</span>}
          {product.bundle?.qty && <span className="badge badge-soft">Lot de {product.bundle.qty} : {money(product.bundle.price)}</span>}
          {soldOut && <span className="badge badge-soft">Épuisé</span>}
        </div>
        {!soldOut && (
          <button className="quick-add" onClick={quickAdd} aria-label={`Ajouter ${product.name} au panier`}>
            <IconPlus size={16} /> Ajouter au panier
          </button>
        )}
      </div>

      <div className="product-info">
        <h3><Link to={`/produit/${product.slug}`}>{product.name}</Link></h3>
        <p className="product-tagline">{product.tagline}</p>
        <div className="product-foot">
          <div className="price-row">
            <span className="price">{money(product.price)}</span>
            {product.compareAtPrice > product.price && <s className="compare">{money(product.compareAtPrice)}</s>}
          </div>
          <button className="btn btn-primary btn-sm" onClick={buyNow} disabled={soldOut}>Acheter</button>
        </div>
      </div>
    </article>
  );
}
