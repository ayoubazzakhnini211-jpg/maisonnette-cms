import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import CartDrawer from './CartDrawer.jsx';
import { money, FREE_SHIPPING_FROM } from '../utils.js';
import { trackVisit } from '../tracking.js';

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Maisonnette, accueil">
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="var(--brand)" />
        <path d="M14 32 32 16l18 16v16a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2z" fill="#f6efe3" />
        <rect x="27" y="36" width="10" height="14" rx="2" fill="var(--gold)" />
      </svg>
      <span>Maisonnette</span>
    </Link>
  );
}

export default function ShopLayout() {
  const { count, setOpen } = useCart();
  const { customer } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { trackVisit(); }, []);

  return (
    <div className="shop">
      <div className="announce">🚚 Livraison offerte dès {money(FREE_SHIPPING_FROM)}<span className="hide-sm"> · Paiement à la livraison disponible · Retours 30 jours</span></div>
      <header className="site-header">
        <div className="container header-inner">
          <Logo />
          <nav className="header-actions">
            {customer ? (
              <NavLink to="/compte" className="account-chip">
                {customer.avatar ? <img src={customer.avatar} alt="" referrerPolicy="no-referrer" /> : <span className="avatar-fallback">{customer.name?.[0] || '?'}</span>}
                <span className="hide-sm">{customer.name?.split(' ')[0] || 'Mon compte'}</span>
              </NavLink>
            ) : (
              <NavLink to="/connexion" className="btn btn-ghost btn-sm">Se connecter</NavLink>
            )}
            <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Panier, ${count} article(s)`}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" />
              </svg>
              {count > 0 && <span className="cart-count">{count}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <Logo />
            <p className="muted">Des objets malins, testés à la maison, pour gagner du temps chaque jour.</p>
          </div>
          <div className="footer-cols">
            <div><strong>Boutique</strong><Link to="/">Tous les produits</Link><Link to="/connexion">Mon compte</Link></div>
            <div><strong>Aide</strong><span>Livraison 3 à 7 jours</span><span>Retours sous 30 jours</span></div>
          </div>
        </div>
        <div className="container footer-bottom muted">© {new Date().getFullYear()} Maisonnette · <Link to="/admin">Espace admin</Link></div>
      </footer>

      <CartDrawer />
    </div>
  );
}
