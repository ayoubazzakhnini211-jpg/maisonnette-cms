import jwt from 'jsonwebtoken';

export const signToken = (payload, expiresIn = '7d') =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });

function readToken(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

function decode(req) {
  const token = readToken(req);
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

/** Ajoute req.user si un jeton valide est présent, sans bloquer (achat invité). */
export function optionalAuth(req, _res, next) {
  req.user = decode(req);
  next();
}

export function requireCustomer(req, res, next) {
  const user = decode(req);
  if (!user || user.role !== 'customer') return res.status(401).json({ error: 'Connexion requise' });
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  const user = decode(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Accès réservé à l’administrateur' });
  req.user = user;
  next();
}
