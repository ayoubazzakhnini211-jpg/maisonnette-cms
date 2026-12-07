import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Customer from '../models/Customer.js';
import Visit from '../models/Visit.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const PRODUCT_FIELDS = [
  'name', 'tagline', 'description', 'highlights', 'price', 'compareAtPrice', 'cost',
  'bundle', 'image', 'emoji', 'accent', 'stock', 'active', 'featured',
];
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
const isId = (id) => mongoose.isValidObjectId(id);

/* ---------- Tableau de bord ---------- */
router.get('/stats', async (_req, res) => {
  // Tout est calculé en UTC, comme $dateToString de MongoDB
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 13);

  const valid = { status: { $ne: 'annulée' } };
  const [totals] = await Order.aggregate([
    { $match: valid },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$_id',
        total: { $first: '$total' },
        cost: { $sum: { $multiply: ['$items.unitCost', '$items.qty'] } },
      },
    },
    { $group: { _id: null, revenue: { $sum: '$total' }, cost: { $sum: '$cost' }, orders: { $sum: 1 } } },
  ]);

  const [byDay, byStatus, topProducts, customers, recent, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { ...valid, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Product.find().sort({ sold: -1 }).limit(5).select('name emoji sold price cost stock'),
    Customer.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(6).select('number contact total status payment createdAt'),
    Product.find({ stock: { $lt: 10 } }).select('name emoji stock'),
  ]);

  // Série complète de 14 jours (jours sans commande = 0)
  const days = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const found = byDay.find((x) => x._id === key);
    days.push({ date: key, revenue: found?.revenue || 0, orders: found?.orders || 0 });
  }

  const revenue = totals?.revenue || 0;
  const orders = totals?.orders || 0;
  res.json({
    revenue,
    orders,
    grossMargin: revenue - (totals?.cost || 0),
    averageOrder: orders ? revenue / orders : 0,
    customers,
    days,
    byStatus: Object.fromEntries(ORDER_STATUSES.map((s) => [s, byStatus.find((b) => b._id === s)?.count || 0])),
    topProducts,
    recent,
    lowStock,
  });
});

/* ---------- Sources de trafic ---------- */
router.get('/sources', async (req, res) => {
  const days = [7, 30, 90, 365].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const since = new Date(Date.now() - days * 86400000);
  const validOrders = { status: { $ne: 'annulée' }, createdAt: { $gte: since } };

  const [visits, orders, campaigns, devices] = await Promise.all([
    Visit.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$source', visits: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: validOrders },
      { $group: { _id: { $ifNull: ['$attribution.source', 'direct'] }, orders: { $sum: 1 }, revenue: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { ...validOrders, 'attribution.campaign': { $nin: [null, ''] } } },
      {
        $group: {
          _id: { source: '$attribution.source', medium: '$attribution.medium', campaign: '$attribution.campaign' },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 20 },
    ]),
    Visit.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$device', visits: { $sum: 1 } } },
    ]),
  ]);

  const keys = new Set([...visits.map((v) => v._id), ...orders.map((o) => o._id)].filter(Boolean));
  const sources = [...keys]
    .map((key) => {
      const v = visits.find((x) => x._id === key)?.visits || 0;
      const o = orders.find((x) => x._id === key);
      return { source: key, visits: v, orders: o?.orders || 0, revenue: o?.revenue || 0, conversion: v ? Math.min(1, (o?.orders || 0) / v) : 0 };
    })
    .sort((a, b) => b.revenue - a.revenue || b.visits - a.visits);

  res.json({
    days,
    totals: {
      visits: sources.reduce((s, x) => s + x.visits, 0),
      orders: sources.reduce((s, x) => s + x.orders, 0),
      revenue: sources.reduce((s, x) => s + x.revenue, 0),
    },
    sources,
    campaigns: campaigns.map((c) => ({ ...c._id, orders: c.orders, revenue: c.revenue })),
    devices: Object.fromEntries(devices.map((d) => [d._id, d.visits])),
  });
});

/* ---------- Produits ---------- */
router.get('/products', async (_req, res) => {
  res.json(await Product.find().sort({ createdAt: 1 }));
});

router.post('/products', async (req, res) => {
  const product = await Product.create(pick(req.body, PRODUCT_FIELDS));
  res.status(201).json(product);
});

router.put('/products/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Produit introuvable' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Produit introuvable' });
  product.set(pick(req.body, PRODUCT_FIELDS));
  await product.save();
  res.json(product);
});

router.delete('/products/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Produit introuvable' });
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

/* ---------- Commandes ---------- */
router.get('/orders', async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status && ORDER_STATUSES.includes(status)) filter.status = status;
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ number: rx }, { 'contact.name': rx }, { 'contact.email': rx }, { 'contact.phone': rx }];
  }
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(500));
});

router.patch('/orders/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Commande introuvable' });
  const { status, paymentStatus } = req.body || {};
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Commande introuvable' });

  if (status) {
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Statut invalide' });
    // Annulation : on remet le stock en place
    if (status === 'annulée' && order.status !== 'annulée') {
      await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty, sold: -i.qty } })));
      await Customer.updateOne({ _id: order.customer }, { $inc: { totalSpent: -order.total, ordersCount: -1 } });
    } else if (order.status === 'annulée' && status !== 'annulée') {
      await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.qty, sold: i.qty } })));
      await Customer.updateOne({ _id: order.customer }, { $inc: { totalSpent: order.total, ordersCount: 1 } });
    }
    order.status = status;
    // Paiement à la livraison : encaissé quand la commande est livrée
    if (status === 'livrée' && order.payment.method === 'cod') {
      order.payment.status = 'payé';
      order.payment.paidAt = new Date();
    }
  }
  if (paymentStatus) order.payment.status = paymentStatus;
  await order.save();
  res.json(order);
});

/* ---------- Clients ---------- */
router.get('/customers', async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  res.json(await Customer.find(filter).sort({ createdAt: -1 }).limit(500));
});

router.get('/customers/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Client introuvable' });
  const customer = await Customer.findById(req.params.id);
  if (!customer) return res.status(404).json({ error: 'Client introuvable' });
  const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 });
  res.json({ customer, orders });
});

export default router;
