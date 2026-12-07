import { Router } from 'express';
import Product from '../models/Product.js';

const router = Router();

// Catalogue public : uniquement les produits actifs, sans le prix d'achat.
router.get('/', async (_req, res) => {
  const products = await Product.find({ active: true }).sort({ featured: -1, createdAt: 1 });
  res.json(products.map((p) => p.toPublic()));
});

router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true });
  if (!product) return res.status(404).json({ error: 'Produit introuvable' });
  res.json(product.toPublic());
});

export default router;
