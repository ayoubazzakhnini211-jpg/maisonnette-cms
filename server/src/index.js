import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { ensureSeed } from './seed.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes, { FREE_SHIPPING_FROM, SHIPPING_FEE } from './routes/orders.js';
import adminRoutes from './routes/admin.js';

const PORT = process.env.PORT || 4000;
if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET manquant dans le fichier .env');
  process.exit(1);
}

const app = express();

// CORS : seules les URL du front (local + Vercel) peuvent appeler l'API
const allowed = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''));
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowed.includes(origin)) return cb(null, true);
      cb(new Error(`Origine non autorisée par CORS : ${origin}`));
    },
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => res.json({ name: 'Maisonnette API', status: 'ok' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.get('/api/config', (_req, res) =>
  res.json({ freeShippingFrom: FREE_SHIPPING_FROM, shippingFee: SHIPPING_FEE, currency: 'USD' })
);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Route introuvable' }));

// Gestion centralisée des erreurs (Express 5 attrape aussi les erreurs async)
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.code === 11000) return res.status(409).json({ error: 'Cette valeur existe déjà' });
  if (err.message?.startsWith('Origine non autorisée')) return res.status(403).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
});

await connectDB(process.env.MONGODB_URI);
await ensureSeed();
app.listen(PORT, () => console.log(`🚀 API sur http://localhost:${PORT}`));
