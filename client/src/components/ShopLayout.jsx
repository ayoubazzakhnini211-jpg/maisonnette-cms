import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import CartDrawer from './CartDrawer.jsx';
import { money } from '../utils.js';
import { trackVisit } from '../tracking.js';
import { STORE } from '../store.js';
import { IconBag, IconUser, IconMenu, IconClose, IconCash, IconTruck, IconReturn } from './Icons.jsx';

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="Maisonnette, accueil">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M5 15.5 16 6l11 9.5" className="logo-roof" />
        <path d="M8 13.5V26h16V13.5" />
        <path d="M13.5 26v-6.5h5V26" />
      </svg>
      <span>Maisonnette</span>
    </Link>
  );
}

const NAV = [
  { to: '/#collection', label: 'Collection' },
  { to: '/#best-sellers', label: 'Best-sellers' },
  { to: '/#comment', label: 'Comment ça marche' },
  { to: '/#faq', label: 'FAQ' },
];

export default function ShopLayout() {
  const { count, setOpen } = useCart();
  const { customer } = useAuth();
  const { pathname, hash } = useLocation();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Ancres (/#faq) : défiler jusqu'à la section ; sinon haut de page
  useEffect(() => {
    setMenu(false);
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => { trackVisit(); }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  const account = customer ? (
    <NavLink to="/compte" className="icon-btn" aria-label="Mon compte">
      {customer.avatar ? <img src={customer.avatar} alt="" referrerPolicy="no-referrer" className="icon-avatar" /> : <IconUser />}
    </NavLink>
  ) : (
    <NavLink to="/connexion" className="icon-btn" aria-label="Se connecter" title="Se connecter"><IconUser /></NavLink>
  );

  return (
    <div className="shop">
      <div className="announce">
        <div className="container announce-inner">
          <span><IconTruck size={15} /> Livraison offerte dès {money(STORE.freeShippingFrom)}</span>
          <span className="hide-md"><IconCash size={15} /> Paiement à la livraison</span>
          <span className="hide-md"><IconReturn size={15} /> Retours sous {STORE.returnDays} jours</span>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <button className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="Ouvrir le menu"><IconMenu /></button>
          <Logo />
          <nav className="main-nav" aria-label="Navigation principale">
            {NAV.map((n) => <Link key={n.to} to={n.to} className={pathname === '/' && hash === n.to.slice(1) ? 'active' : ''}>{n.label}</Link>)}
          </nav>
          <div className="header-actions">
            {!customer && <NavLink to="/connexion" className="signin-link">Se connecter</NavLink>}
            {account}
            <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Panier, ${count} article(s)`}>
              <IconBag size={20} />
              <span className="cart-label">Panier</span>
              <span className="cart-count">{count}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile */}
      <div className={`overlay ${menu ? 'show' : ''}`} onClick={() => setMenu(false)} />
      <aside className={`mobile-menu ${menu ? 'open' : ''}`} aria-hidden={!menu} aria-label="Menu">
        <div className="mobile-menu-head">
          <Logo />
          <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Fermer le menu"><IconClose /></button>
        </div>
        <nav>
          <Link to="/">Accueil</Link>
          {NAV.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          <Link to={customer ? '/compte' : '/connexion'}>{customer ? 'Mon compte' : 'Se connecter'}</Link>
        </nav>
        <ul className="mobile-menu-perks">
          <li><IconCash size={18} /> Paiement à la livraison</li>
          <li><IconTruck size={18} /> Livraison offerte dès {money(STORE.freeShippingFrom)}</li>
          <li><IconReturn size={18} /> Retours sous {STORE.returnDays} jours</li>
        </ul>
      </aside>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>Des objets pensés pour simplifier le ménage, le rangement et le confort de la maison.</p>
            <p className="footer-perks"><span>Paiement à la livraison</span><span>Livraison offerte dès {money(STORE.freeShippingFrom)}</span><span>Retours {STORE.returnDays} jours</span></p>
          </div>
          <div>
            <h4>Boutique</h4>
            <Link to="/#collection">La collection</Link>
            <Link to="/#best-sellers">Best-sellers</Link>
            <Link to="/#comment">Comment ça marche</Link>
            <Link to={customer ? '/compte' : '/connexion'}>Mon compte</Link>
          </div>
          <div>
            <h4>Aide</h4>
            <Link to="/#faq">Questions fréquentes</Link>
            <span>Livraison : {STORE.shippingDays}</span>
            <span>Retours sous {STORE.returnDays} jours</span>
          </div>
          <div>
            <h4>Paiement</h4>
            <span>À la livraison (espèces)</span>
            <span>Carte bancaire</span>
            <span className="pay-marks"><b>VISA</b><b>Mastercard</b></span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Maisonnette. Tous droits réservés.</span>
          <Link to="/admin">Espace admin</Link>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
