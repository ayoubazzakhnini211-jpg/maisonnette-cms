import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import Admin from '../models/Admin.js';
import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import { signToken, requireCustomer, requireAdmin } from '../middleware/auth.js';

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const publicCustomer = (c) => ({
  id: c._id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  avatar: c.avatar,
  address: c.address,
});

/* ---------- Administrateur (email + mot de passe) ---------- */
router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' });
  const admin = await Admin.findOne({ email: String(email).toLowerCase() });
  if (!admin || !(await admin.checkPassword(password))) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }
  const token = signToken({ id: admin._id, role: 'admin' }, '12h');
  res.json({ token, admin: { email: admin.email, name: admin.name } });
});

router.get('/admin/me', requireAdmin, async (req, res) => {
  const admin = await Admin.findById(req.user.id).select('email name');
  if (!admin) return res.status(401).json({ error: 'Session expirée' });
  res.json({ admin });
});

/* ---------- Client : connexion Google (OAuth 2.0 / OpenID Connect) ----------
 * Le front reçoit un "ID token" signé par Google via le bouton « Se connecter avec Google ».
 * On le vérifie ici avec google-auth-library (signature + audience = notre Client ID),
 * puis on crée / met à jour le client et on renvoie notre propre JWT.
 */
router.post('/google', async (req, res) => {
  const { credential } = req.body || {};
  if (!credential) return res.status(400).json({ error: 'Jeton Google manquant' });
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ error: 'GOOGLE_CLIENT_ID non configuré sur le serveur' });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ error: 'Jeton Google invalide' });
  }
  if (!payload?.email_verified) return res.status(401).json({ error: 'Email Google non vérifié' });

  // Si le client a déjà acheté en invité avec cet email, on rattache son historique.
  const customer = await Customer.findOneAndUpdate(
    { email: payload.email.toLowerCase() },
    {
      $set: { googleId: payload.sub, avatar: payload.picture || '', isGuest: false, lastLoginAt: new Date() },
      $setOnInsert: { name: payload.name || '' },
    },
    { upsert: true, new: true }
  );
  if (!customer.name && payload.name) {
    customer.name = payload.name;
    await customer.save();
  }

  const token = signToken({ id: customer._id, role: 'customer' }, '30d');
  res.json({ token, customer: publicCustomer(customer) });
});

router.get('/me', requireCustomer, async (req, res) => {
  const customer = await Customer.findById(req.user.id);
  if (!customer) return res.status(401).json({ error: 'Session expirée' });
  const orders = await Order.find({ customer: customer._id })
    .sort({ createdAt: -1 })
    .select('number items total status payment createdAt')
    .lean();
  res.json({ customer: publicCustomer(customer), orders });
});

router.put('/me', requireCustomer, async (req, res) => {
  const { name, phone, address } = req.body || {};
  const customer = await Customer.findByIdAndUpdate(
    req.user.id,
    { $set: { name, phone, address } },
    { new: true, runValidators: true }
  );
  res.json({ customer: publicCustomer(customer) });
});

export default router;
