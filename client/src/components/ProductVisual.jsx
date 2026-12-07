/**
 * Visuel produit, par ordre de priorité :
 * 1. la photo renseignée dans l'admin (« URL de l'image »), en plein cadre ;
 * 2. l'illustration studio du produit ;
 * 3. à défaut, son pictogramme.
 */
import ProductArt, { hasArt } from './ProductArt.jsx';

const BACKDROPS = {
  'brosse-rotative-electrique': '#ebe5da',
  'pommeau-de-douche-filtrant': '#dde7e2',
  'nettoyeur-vapeur-portable': '#e9e2d6',
  'organiseurs-de-frigo-transparents-set': '#dfe6e1',
  'sacs-sous-vide-pompe-electrique': '#e8e3da',
  'lampe-murale-led-sans-fil': '#d9d3c6',
  'organiseur-coulissant-sous-l-evier': '#e4e8e0',
  'rouleau-anti-poils-reutilisable': '#ece4da',
  'diffuseur-effet-flamme': '#d8d6cc',
  'machine-sous-vide-pour-aliments': '#e6e4da',
};

export default function ProductVisual({ product, size = 'md', eager = false }) {
  const { image, slug, name } = product;
  return (
    <div className={`visual visual-${size}`} style={{ '--tint': BACKDROPS[slug] || '#e9e5dc' }}>
      {image ? (
        <img src={image} alt={name} loading={eager ? 'eager' : 'lazy'} />
      ) : hasArt(slug) ? (
        <ProductArt slug={slug} label={name} variant={size} />
      ) : (
        <span className="visual-emoji" role="img" aria-label={name}>{product.emoji || '📦'}</span>
      )}
    </div>
  );
}
