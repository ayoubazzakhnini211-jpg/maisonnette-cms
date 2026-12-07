import mongoose from 'mongoose';

const slugify = (s) =>
  s
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    highlights: [{ type: String }],
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    cost: { type: Number, min: 0, default: 0 }, // prix d'achat, visible seulement en admin
    bundle: {
      qty: { type: Number, min: 2 },
      price: { type: Number, min: 0 },
    },
    image: { type: String, default: '' },
    emoji: { type: String, default: '📦' },
    accent: { type: String, default: '#e8efe9' },
    stock: { type: Number, default: 100, min: 0 },
    active: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    sold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre('validate', function () {
  if (!this.slug || this.isModified('name')) this.slug = slugify(this.name);
});

// Champs cachés au public (marge, coût)
productSchema.methods.toPublic = function () {
  const o = this.toObject();
  delete o.cost;
  delete o.sold;
  return o;
};

export default mongoose.model('Product', productSchema);
