import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ProductVisual from './ProductVisual.jsx';
import QtyStepper from './QtyStepper.jsx';
import { IconCheck, IconClose } from './Icons.jsx';
import { money, linePrice, FREE_SHIPPING_FROM } from '../utils.js';

export default function CartDrawer() {
  const cart = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && cart.setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cart]);

  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <>
      <div className={`overlay ${cart.open ? 'show' : ''}`} onClick={() => cart.setOpen(false)} />
      <aside className={`drawer ${cart.open ? 'open' : ''}`} aria-hidden={!cart.open} aria-label="Panier">
        <div className="drawer-head">
          <h2>Votre panier <span className="muted">({cart.count})</span></h2>
          <button className="btn btn-icon btn-flat" onClick={() => cart.setOpen(false)} aria-label="Fermer"><IconClose /></button>
        </div>

        {cart.items.length > 0 && (
          <div className="ship-progress">
            <p className="small">
              {cart.toFreeShipping > 0
                ? <>Plus que <strong>{money(cart.toFreeShipping)}</strong> pour la livraison offerte</>
                : <><IconCheck size={14} /> La livraison est <strong>offerte</strong></>}
            </p>
            <div className="bar"><span style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <div className="empty">
              <p>Votre panier est vide.</p>
              <button className="btn btn-ghost" onClick={() => cart.setOpen(false)}>Continuer mes achats</button>
            </div>
          ) : (
            cart.items.map(({ product, qty }) => (
              <div className="line" key={product._id}>
                <ProductVisual product={product} size="sm" />
                <div className="line-info">
                  <strong>{product.name}</strong>
                  <div className="line-meta">
                    <QtyStepper value={qty} onChange={(q) => cart.setQty(product._id, q)} />
                    <span className="line-price">{money(linePrice(product, qty))}</span>
                  </div>
                  {product.bundle?.qty && qty < product.bundle.qty && (
                    <button className="link small" onClick={() => cart.setQty(product._id, product.bundle.qty)}>
                      Passer au lot de {product.bundle.qty} pour {money(product.bundle.price)}
                    </button>
                  )}
                </div>
                <button className="btn-flat remove" onClick={() => cart.remove(product._id)} aria-label={`Retirer ${product.name}`}><IconClose size={16} /></button>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-foot">
            {cart.discount > 0 && <div className="row muted"><span>Économie lot</span><span>−{money(cart.discount)}</span></div>}
            <div className="row total"><span>Sous-total</span><span>{money(cart.subtotal)}</span></div>
            <button className="btn btn-primary btn-block btn-lg" onClick={() => { cart.setOpen(false); navigate('/paiement'); }}>
              Commander
            </button>
            <p className="tiny muted center">Sans création de compte · Paiement sécurisé ou à la livraison</p>
          </div>
        )}
      </aside>
    </>
  );
}
