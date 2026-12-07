/**
 * Visuel produit.
 * - Photo renseignée dans l'admin (« URL de l'image ») : affichée en plein cadre.
 * - Sinon : mise en scène « studio » (mur + sol) dans une palette de neutres chauds
 *   commune à toute la boutique, pour garder une collection harmonieuse.
 */
const BACKDROPS = ['#ECE7DE', '#E2E9E3', '#EEE6DB', '#E7E5DE', '#E9E2D6', '#DEE7E1', '#EAE4DA'];

function backdrop(key = '') {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BACKDROPS[h % BACKDROPS.length];
}

export default function ProductVisual({ product, size = 'md', eager = false }) {
  const photo = product.image;
  return (
    <div className={`visual visual-${size} ${photo ? 'has-photo' : 'is-studio'}`} style={{ '--tint': backdrop(product.slug || product.name) }}>
      {photo ? (
        <img src={photo} alt={product.name} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <span className="visual-stage">
          <span className="visual-emoji" role="img" aria-label={product.name}>{product.emoji || '📦'}</span>
        </span>
      )}
    </div>
  );
}
