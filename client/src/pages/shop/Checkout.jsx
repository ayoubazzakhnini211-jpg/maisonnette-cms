import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api.js';
import { getAttribution } from '../../tracking.js';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import ProductVisual from '../../components/ProductVisual.jsx';
import QtyStepper from '../../components/QtyStepper.jsx';
import { IconCard, IconCash, IconLock } from '../../components/Icons.jsx';
import {
  money, linePrice, cardBrand, luhn, formatCardNumber, formatExpiry, expiryValid, onlyDigits,
} from '../../utils.js';

const EMPTY = { name: '', email: '', phone: '', line: '', city: '', zip: '', country: 'Maroc' };

export default function Checkout() {
  const cart = useCart();
  const { customer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [method, setMethod] = useState('card');
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Client connecté avec Google : on pré-remplit
  useEffect(() => {
    if (!customer) return;
    setForm((f) => ({
      ...f,
      name: f.name || customer.name || '',
      email: f.email || customer.email || '',
      phone: f.phone || customer.phone || '',
      line: f.line || customer.address?.line || '',
      city: f.city || customer.address?.city || '',
      zip: f.zip || customer.address?.zip || '',
      country: customer.address?.country || f.country,
    }));
  }, [customer]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (cart.items.length === 0) {
    return (
      <div className="container section center">
        <h1>Votre panier est vide</h1>
        <p className="muted">Ajoutez un produit pour passer commande.</p>
        <Link to="/" className="btn btn-primary">Voir les produits</Link>
      </div>
    );
  }

  const brand = cardBrand(card.number);

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Indiquez votre nom complet';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Email invalide';
    if (onlyDigits(form.phone).length < 8) e.phone = 'Numéro de téléphone invalide';
    if (form.line.trim().length < 4) e.line = 'Adresse requise';
    if (!form.city.trim()) e.city = 'Ville requise';
    if (method === 'card') {
      if (!luhn(card.number)) e.number = 'Numéro de carte invalide';
      if (!expiryValid(card.expiry)) e.expiry = 'Date invalide';
      if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = 'CVC invalide';
      if (card.holder.trim().length < 2) e.holder = 'Nom requis';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev) {
    ev.preventDefault();
    setServerError('');
    if (!validate()) {
      document.querySelector('.field.has-error input')?.focus();
      return;
    }
    setSubmitting(true);
    try {
      // Simulation de l'autorisation bancaire (mode démo)
      if (method === 'card') await new Promise((r) => setTimeout(r, 1200));
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: cart.items.map((i) => ({ productId: i.product._id, qty: i.qty })),
          contact: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
          shippingAddress: { line: form.line.trim(), city: form.city.trim(), zip: form.zip.trim(), country: form.country },
          // On n'envoie JAMAIS le numéro complet : uniquement la marque et les 4 derniers chiffres.
          payment: method === 'card' ? { method, brand: brand || 'Carte', last4: onlyDigits(card.number).slice(-4) } : { method },
          attribution: getAttribution(),
        },
      });
      cart.clear();
      navigate(`/merci/${order.number}`, { state: order, replace: true });
    } catch (e) {
      setServerError(e.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="container section">
      <div className="checkout">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <div className="checkout-head">
            <h1>Paiement</h1>
            {!customer && (
              <p className="small muted">
                Commande express, sans compte. Déjà client ? <Link to="/connexion?suite=/paiement">Se connecter</Link>
              </p>
            )}
          </div>

          <fieldset className="card">
            <legend>1. Vos coordonnées</legend>
            <Field label="Nom complet" error={errors.name}>
              <input value={form.name} onChange={set('name')} autoComplete="name" placeholder="Prénom Nom" />
            </Field>
            <div className="two">
              <Field label="Email" error={errors.email} hint="Pour la confirmation de commande">
                <input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="vous@exemple.com" />
              </Field>
              <Field label="Téléphone" error={errors.phone} hint="Le livreur vous appelle avant de passer">
                <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="06 12 34 56 78" />
              </Field>
            </div>
          </fieldset>

          <fieldset className="card">
            <legend>2. Livraison</legend>
            <Field label="Adresse" error={errors.line}>
              <input value={form.line} onChange={set('line')} autoComplete="street-address" placeholder="N°, rue, appartement" />
            </Field>
            <div className="three">
              <Field label="Ville" error={errors.city}>
                <input value={form.city} onChange={set('city')} autoComplete="address-level2" />
              </Field>
              <Field label="Code postal">
                <input value={form.zip} onChange={set('zip')} autoComplete="postal-code" inputMode="numeric" />
              </Field>
              <Field label="Pays">
                <select value={form.country} onChange={set('country')} autoComplete="country-name">
                  {['Maroc', 'France', 'Belgique', 'Suisse', 'Canada', 'Tunisie', 'Algérie', 'Sénégal'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </fieldset>

          <fieldset className="card">
            <legend>3. Paiement</legend>
            <div className="pay-methods" role="radiogroup">
              <label className={`pay-method ${method === 'card' ? 'active' : ''}`}>
                <input type="radio" name="method" checked={method === 'card'} onChange={() => setMethod('card')} />
                <span className="pay-title"><IconCard size={18} /> Carte bancaire</span>
                <span className="card-logos"><b>VISA</b><b>MC</b><b>AMEX</b></span>
              </label>
              <label className={`pay-method ${method === 'cod' ? 'active' : ''}`}>
                <input type="radio" name="method" checked={method === 'cod'} onChange={() => setMethod('cod')} />
                <span className="pay-title"><IconCash size={18} /> Paiement à la livraison</span>
                <span className="small muted">Vous payez en espèces au livreur</span>
              </label>
            </div>

            {method === 'card' && (
              <div className="card-form">
                <div className="demo-note tiny">Mode démo : aucun débit réel. Carte de test : <code>4242 4242 4242 4242</code>, date future, CVC au choix.</div>
                <Field label="Numéro de carte" error={errors.number}>
                  <div className="input-icon">
                    <input inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234"
                      value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} />
                    {brand && <span className="brand-tag">{brand}</span>}
                  </div>
                </Field>
                <div className="three">
                  <Field label="Expiration" error={errors.expiry}>
                    <input inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA"
                      value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} />
                  </Field>
                  <Field label="CVC" error={errors.cvc}>
                    <input inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4}
                      value={card.cvc} onChange={(e) => setCard({ ...card, cvc: onlyDigits(e.target.value).slice(0, 4) })} />
                  </Field>
                  <Field label="Titulaire" error={errors.holder}>
                    <input autoComplete="cc-name" value={card.holder} onChange={(e) => setCard({ ...card, holder: e.target.value })} />
                  </Field>
                </div>
              </div>
            )}
          </fieldset>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <button className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? (method === 'card' ? 'Paiement en cours…' : 'Validation…') : method === 'card' ? `Payer ${money(cart.total)}` : `Confirmer la commande · ${money(cart.total)}`}
          </button>
          <p className="tiny muted center secure-note"><IconLock size={13} /> Vos informations sont chiffrées. En commandant, vous acceptez nos conditions de vente.</p>
        </form>

        <aside className="summary card">
          <h2>Récapitulatif</h2>
          {cart.items.map(({ product, qty }) => (
            <div className="line" key={product._id}>
              <ProductVisual product={product} size="sm" />
              <div className="line-info">
                <strong>{product.name}</strong>
                <div className="line-meta">
                  <QtyStepper value={qty} onChange={(q) => cart.setQty(product._id, q)} />
                  <span className="line-price">{money(linePrice(product, qty))}</span>
                </div>
              </div>
            </div>
          ))}
          <div className="totals">
            {cart.discount > 0 && <div className="row ok"><span>Remise lot</span><span>−{money(cart.discount)}</span></div>}
            <div className="row"><span>Sous-total</span><span>{money(cart.subtotal)}</span></div>
            <div className="row"><span>Livraison</span><span>{cart.shipping === 0 ? 'Offerte' : money(cart.shipping)}</span></div>
            <div className="row total"><span>Total</span><span>{money(cart.total)}</span></div>
          </div>
          {cart.toFreeShipping > 0 && <p className="small muted">Ajoutez {money(cart.toFreeShipping)} pour la livraison offerte.</p>}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}
