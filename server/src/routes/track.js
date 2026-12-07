import { Router } from 'express';
import Visit from '../models/Visit.js';
import { readAttribution, clean } from '../lib/source.js';

const router = Router();

// Enregistre une visite (appelée une fois par session par la boutique). Aucune donnée personnelle.
router.post('/visit', async (req, res) => {
  const { attribution, landing, device } = req.body || {};
  await Visit.create({
    ...readAttribution(attribution),
    landing: clean(landing, 120),
    device: device === 'mobile' ? 'mobile' : 'desktop',
  });
  res.status(204).end();
});

export default router;
