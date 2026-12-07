import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    googleId: { type: String, index: true, sparse: true },
    avatar: { type: String, default: '' },
    address: {
      line: String,
      city: String,
      zip: String,
      country: String,
    },
    // true tant que le client n'a acheté qu'en invité (sans connexion Google)
    isGuest: { type: Boolean, default: true },
    ordersCount: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Customer', customerSchema);
