import { Router } from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Customer from '../models/Customer.js';
import { optionalAuth, requireCustomer } from '../middleware/auth.js';
import { readAttribution } from '../lib/source.js';

const router = Router();

export const FREE_SHIPPING_FROM = 50;
export const SHIPPING_FEE = 4.9;
const round = (n) => Math.round(n * 100) / 100;

/** Prix d'une ligne en tenant compte de l'offre « lot » (ex. 2 pour 39 $). */
function linePrice(product, qty) {
  const b = product.bundle;
  if (b?.qty && b?.price && qty >= b.qty) {
    const bundles = Math.floor(qty / b.qty);
    return round(bundles * b.price + (qty % b.qty) * product.price);
  }
  return round(qty * product.price);
}

/**
 * Passer commande — accessible SANS compte (achat rapide).
 * Les prix sont toujours recalculés côté serveur : on ne fait jamais confiance au panier du navigateur.
 */
router.post('/', optionalAuth, async (req, res) => {
  const { items, contact, shippingAddress, payment, note, attribution } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Panier vide' });
  if (!contact?.name || !contact?.email || !contact?.phone) {
    return res.status(400).json({ error: 'Nom, email et téléphone sont obligatoires' });
  }
  if (!/^\S+@\S+\.\S+$/.test(contact.email)) return res.status(400).json({ error: 'Email invalide' });
  if (!shippingAddress?.line || !shippingAddress?.city) {
    return res.status(400).json({ error: 'Adresse de livraison incomplète' });
  }
  if (!['card', 'cod'].includes(payment?.method)) {
    return res.status(400).json({ error: 'Moyen de paiement invalide' });
  }

  // Construire les lignes à partir de la base
  const ids = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids }, active: true });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  for (const it of items) {
    const p = byId.get(String(it.productId));
    const qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
    if (!p) return res.status(400).json({ error: 'Un produit du panier n’est plus disponible' });
    if (p.stock < qty) return res.status(409).json({ error: `Stock insuffisant pour « ${p.name} »` });
    lines.push({
      product: p._id,
      name: p.name,
      emoji: p.emoji,
      unitPrice: p.price,
      unitCost: p.cost,
      qty,
      lineTotal: linePrice(p, qty),
    });
  }

  const gross = round(lines.reduce((s, l) => s + l.unitPrice * l.qty, 0));
  const subtotal = round(lines.reduce((s, l) => s + l.lineTotal, 0));
  const discount = round(gross - subtotal);
  const shippingFee = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const total = round(subtotal + shippingFee);

  // Paiement : l'interface carte est une SIMULATION (mode démo).
  // Seules la marque et les 4 derniers chiffres arrivent ici — jamais le numéro complet.
  // Pour un vrai encaissement, brancher Stripe Checkout / Payment Intents (voir README).
  const pay = { method: payment.method, status: 'en attente' };
  if (payment.method === 'card') {
    if (!/^\d{4}$/.test(payment.last4 || '')) return res.status(400).json({ error: 'Paiement carte refusé' });
    Object.assign(pay, { status: 'payé', brand: payment.brand || 'Carte', last4: payment.last4, paidAt: new Date() });
  }

  // Client : compte Google connecté, sinon fiche « invité » créée / retrouvée par email
  let customer = req.user?.role === 'customer' ? await Customer.findById(req.user.id) : null;
  if (!customer) {
    customer = await Customer.findOneAndUpdate(
      { email: contact.email.toLowerCase() },
      { $setOnInsert: { name: contact.name, isGuest: true } },
      { upsert: true, new: true }
    );
  }
  customer.phone = contact.phone;
  if (!customer.name) customer.name = contact.name;
  customer.address = shippingAddress;
  customer.ordersCount += 1;
  customer.totalSpent = round(customer.totalSpent + total);
  await customer.save();

  const order = await Order.create({
    customer: customer._id,
    contact,
    shippingAddress,
    items: lines,
    subtotal,
    discount,
    shippingFee,
    total,
    payment: pay,
    note,
    attribution: readAttribution(attribution),
  });

  // Mise à jour du stock et des ventes
  await Promise.all(
    lines.map((l) => Product.updateOne({ _id: l.product }, { $inc: { stock: -l.qty, sold: l.qty } }))
  );

  res.status(201).json({
    number: order.number,
    total: order.total,
    payment: { method: pay.method, status: pay.status },
    email: contact.email,
  });
});

router.get('/mine', requireCustomer, async (req, res) => {
  const orders = await Order.find({ customer: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

export default router;
