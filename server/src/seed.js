import 'dotenv/config';
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import Product from './models/Product.js';
import Admin from './models/Admin.js';
import { connectDB } from './config/db.js';

export const PRODUCTS = [
  {
    name: 'Brosse rotative électrique',
    tagline: 'Joints, carrelage, baignoire : propres en 2 minutes, sans frotter.',
    description:
      'Une brosse sans fil avec 4 têtes interchangeables et un manche télescopique. Fini les genoux au sol et les poignets en compote : la rotation fait le travail à votre place.',
    highlights: ['4 têtes incluses (plate, ronde, angle, éponge)', 'Manche télescopique jusqu’à 120 cm', 'Batterie 90 min, recharge USB-C', 'Étanche IPX7'],
    price: 49, compareAtPrice: 79, cost: 15, emoji: '🧽', accent: '#dff1ea', featured: true, stock: 120,
  },
  {
    name: 'Pommeau de douche filtrant',
    tagline: 'Moins de calcaire et de chlore : une peau et des cheveux qui respirent.',
    description:
      'Filtre multicouche qui retient le chlore, le calcaire et les impuretés. Installation en 30 secondes sur tous les flexibles standards, sans outils.',
    highlights: ['Filtration 15 étapes', '3 modes de jet', 'Jusqu’à 30 % d’économie d’eau', 'Cartouche 6 mois incluse'],
    price: 39, compareAtPrice: 59, cost: 8, emoji: '🚿', accent: '#dcecf7', featured: true, stock: 150,
  },
  {
    name: 'Organiseurs de frigo transparents (set)',
    tagline: 'Un frigo rangé comme dans les vidéos, et des aliments qui durent plus longtemps.',
    description:
      'Set de 8 bacs empilables sans BPA, pour voir tout ce que vous avez en un coup d’œil. Moins de gaspillage, plus de place.',
    highlights: ['8 bacs de tailles différentes', 'Plastique sans BPA', 'Poignées pour tirer facilement', 'Lavables au lave-vaisselle'],
    price: 39, compareAtPrice: 55, cost: 10, emoji: '🧊', accent: '#e5f0fb', stock: 90,
  },
  {
    name: 'Sacs sous vide + pompe électrique',
    tagline: 'Divisez par 3 le volume de vos couettes et vêtements en 5 secondes.',
    description:
      'Kit de 10 sacs réutilisables et une pompe électrique compacte. Idéal pour les vêtements de saison, la literie et les valises.',
    highlights: ['10 sacs (S, M, L, XL)', 'Pompe électrique USB', 'Gain de place jusqu’à 80 %', 'Valve anti-retour'],
    price: 45, compareAtPrice: 69, cost: 12, emoji: '🛏️', accent: '#ece6f7', stock: 80,
  },
  {
    name: 'Nettoyeur vapeur portable',
    tagline: 'La vapeur à 105 °C décolle la graisse du four et blanchit les joints.',
    description:
      'Nettoyeur vapeur à main, prêt en 3 minutes, sans produit chimique. Élimine 99,9 % des bactéries sur les surfaces de la maison.',
    highlights: ['Vapeur à 105 °C', 'Prêt en 3 minutes', '9 accessoires inclus', 'Zéro produit chimique'],
    price: 79, compareAtPrice: 119, cost: 25, emoji: '💨', accent: '#f7e9e1', featured: true, stock: 60,
  },
  {
    name: 'Lampe murale LED sans fil',
    tagline: 'Se colle en 10 secondes, s’allume d’un toucher. Parfait pour les locataires.',
    description:
      'Applique LED rechargeable, fixation magnétique ou adhésive, sans perçage ni électricien. Trois températures de lumière et variateur tactile.',
    highlights: ['Aucun perçage, aucun câble', '3 teintes + variateur', 'Autonomie 30 h', 'Rotation 360°'],
    price: 35, compareAtPrice: 49, cost: 8, emoji: '💡', accent: '#fbf1d9', stock: 140,
  },
  {
    name: 'Organiseur coulissant sous l’évier',
    tagline: 'Le placard sous l’évier enfin praticable, même autour des tuyaux.',
    description:
      'Étagère à deux niveaux avec tiroirs coulissants et hauteur réglable, pensée pour contourner la tuyauterie.',
    highlights: ['2 niveaux coulissants', 'Contourne les tuyaux', 'Montage sans outils', 'Acier anti-rouille'],
    price: 42, compareAtPrice: 59, cost: 12, emoji: '🗄️', accent: '#e7efe2', stock: 70,
  },
  {
    name: 'Rouleau anti-poils réutilisable',
    tagline: 'Canapé, lit, vêtements : les poils disparaissent, sans recharges à racheter.',
    description:
      'Rouleau autonettoyant : un aller-retour attrape les poils, on ouvre le réservoir, on vide. Aucune feuille adhésive à jeter.',
    highlights: ['Réutilisable à vie', 'Sans adhésif ni recharge', 'Réservoir autonettoyant', 'Lot de 2 : 39 $'],
    price: 24, compareAtPrice: 34, cost: 4, bundle: { qty: 2, price: 39 }, emoji: '🐾', accent: '#f6e4ea', stock: 200,
  },
  {
    name: 'Diffuseur effet flamme',
    tagline: 'L’ambiance d’un feu de cheminée, l’humidité en plus. Un cadeau qui marque.',
    description:
      'Diffuseur d’huiles essentielles et humidificateur avec effet de flamme LED réaliste. Silencieux, arrêt automatique.',
    highlights: ['Effet flamme 7 couleurs', 'Réservoir 180 ml', 'Silencieux (< 25 dB)', 'Arrêt auto sans eau'],
    price: 45, compareAtPrice: 65, cost: 12, emoji: '🔥', accent: '#fbe6d6', stock: 110,
  },
  {
    name: 'Machine sous vide pour aliments',
    tagline: 'Vos aliments se conservent jusqu’à 5 fois plus longtemps. Meal prep facile.',
    description:
      'Appareil de mise sous vide compact avec soudure automatique. Moins de gaspillage, des économies chaque semaine.',
    highlights: ['Soudure automatique', 'Modes sec / humide', '10 sacs offerts', 'Conservation x5'],
    price: 49, compareAtPrice: 75, cost: 14, emoji: '🥩', accent: '#e9f2e4', stock: 100,
  },
];

/** Remplit la base au premier démarrage (produits + compte admin). */
export async function ensureSeed({ force = false } = {}) {
  if (force) await Product.deleteMany({});
  if ((await Product.estimatedDocumentCount()) === 0) {
    for (const p of PRODUCTS) await Product.create(p);
    console.log(`🌱 ${PRODUCTS.length} produits ajoutés`);
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@maisonnette.shop').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const admin = await Admin.findOne({ email });
  if (!admin) {
    if (!password) {
      console.warn('⚠️  ADMIN_PASSWORD manquant : aucun compte admin créé.');
    } else {
      await Admin.create({ email, passwordHash: await Admin.hash(password) });
      console.log(`👤 Compte admin créé : ${email}`);
    }
  } else if (password && !(await admin.checkPassword(password))) {
    // ADMIN_PASSWORD a changé (ex. script relancé) : la base suit la variable d'environnement
    admin.passwordHash = await Admin.hash(password);
    await admin.save();
    console.log('🔑 Mot de passe admin mis à jour depuis ADMIN_PASSWORD');
  }
}

// Exécution directe : `npm run seed` (réinitialise les produits)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await connectDB(process.env.MONGODB_URI);
  await ensureSeed({ force: process.argv.includes('--force') });
  await mongoose.disconnect();
}
