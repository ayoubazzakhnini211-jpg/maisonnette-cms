import mongoose from 'mongoose';

// Une visite = une session de navigation sur la boutique (une fois par onglet ouvert)
const visitSchema = new mongoose.Schema(
  {
    source: { type: String, index: true },
    medium: String,
    campaign: String,
    landing: String,
    device: { type: String, enum: ['mobile', 'desktop'], default: 'desktop' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

visitSchema.index({ createdAt: -1 });

export default mongoose.model('Visit', visitSchema);
