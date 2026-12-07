import mongoose from 'mongoose';

export const ORDER_STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    emoji: String,
    unitPrice: Number,
    qty: { type: Number, min: 1 },
    lineTotal: Number,
    unitCost: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    contact: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      line: { type: String, required: true },
      city: { type: String, required: true },
      zip: String,
      country: { type: String, default: 'Maroc' },
    },
    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    subtotal: Number,
    discount: { type: Number, default: 0 },
    shippingFee: Number,
    total: Number,
    payment: {
      method: { type: String, enum: ['card', 'cod'], required: true },
      status: { type: String, enum: ['payé', 'en attente', 'remboursé'], default: 'en attente' },
      brand: String,
      last4: String,
      paidAt: Date,
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'nouvelle' },
    // D'où vient le client : instagram, tiktok, facebook, google, direct…
    attribution: {
      source: { type: String, default: 'direct', index: true },
      medium: String,
      campaign: String,
    },
    note: String,
  },
  { timestamps: true }
);

orderSchema.pre('validate', async function () {
  if (this.number) return;
  const count = await this.constructor.countDocuments();
  this.number = `CMD-${String(1001 + count)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
});

export default mongoose.model('Order', orderSchema);
