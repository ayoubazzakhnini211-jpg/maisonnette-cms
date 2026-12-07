// Démarrage en local : node src/index.js (sur Vercel, c'est api/index.js qui sert l'app)
import app, { init } from './app.js';

const PORT = process.env.PORT || 4000;
await init();
app.listen(PORT, () => console.log(`🚀 API sur http://localhost:${PORT}`));
