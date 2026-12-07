/** Visuel produit : photo si une URL est renseignée dans l'admin, sinon pictogramme sur fond coloré. */
export default function ProductVisual({ product, size = 'md' }) {
  return (
    <div className={`visual visual-${size}`} style={{ background: product.accent || '#eef2ee' }}>
      {product.image ? (
        <img src={product.image} alt={product.name} loading="lazy" />
      ) : (
        <span className="visual-emoji" role="img" aria-label={product.name}>{product.emoji || '📦'}</span>
      )}
    </div>
  );
}
