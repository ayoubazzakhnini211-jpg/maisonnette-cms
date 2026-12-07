import mongoose from 'mongoose';

export async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI manquant dans les variables d’environnement');
  if (mongoose.connection.readyState === 1) return; // déjà connecté (instance serverless réutilisée)
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log(`✅ MongoDB connecté (${mongoose.connection.name})`);
}
