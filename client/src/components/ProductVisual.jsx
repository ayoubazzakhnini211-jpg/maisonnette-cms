/**
 * Visuel produit : la photo renseignée dans l'admin (champ « URL de l'image ») si elle existe,
 * sinon une mise en scène sobre du pictogramme sur la couleur du produit.
 */
export default function ProductVisual({ product, size = 'md' }) {
  return (
    <div className={`visual visual-${size} ${product.image ? 'has-photo' : ''}`} style={{ '--tint': product.accent || '#e8ece4' }}>
      {product.image ? (
        <img src={product.image} alt={product.name} loading="lazy" />
      ) : (
        <span className="visual-stage">
          <span className="visual-emoji" role="img" aria-label={product.name}>{product.emoji || '📦'}</span>
        </span>
      )}
    </div>
  );
}
