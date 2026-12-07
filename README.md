# Maisonnette — CMS e-commerce MERN

Boutique en ligne d'objets malins pour la maison, avec :

- **Front-office** (React + Vite) : catalogue, fiche produit, bouton **« Acheter »** (achat sans compte), panier, **interface de paiement** (carte ou paiement à la livraison), **connexion Google** pour les clients fidèles, espace « Mes commandes ».
- **Back-office** (`/admin`) : accès réservé à l'administrateur, tableau de bord (CA, marge brute, panier moyen, ventes sur 14 jours), gestion des **commandes** (statuts, détails), des **produits** (CRUD, prix d'achat / marge, offre « lot ») et des **clients** (invités et comptes Google).
- **API** (Node + Express + MongoDB/Mongoose) : JWT, vérification du jeton Google côté serveur, prix toujours recalculés côté serveur.

```
.
├── client/          # React (Vite) — projet Vercel « maisonnette-shop »
│   ├── src/pages/shop/    # Accueil, Produit, Paiement, Merci, Connexion, Compte
│   ├── src/pages/admin/   # Connexion admin, Tableau de bord, Commandes, Produits, Clients
│   └── vercel.json        # Réécriture SPA
├── server/          # Express — projet Vercel « maisonnette-api » (serverless)
│   ├── src/models/        # Product, Order, Customer, Admin
│   ├── src/routes/        # auth, products, orders, admin
│   ├── api/index.js       # Point d'entrée serverless Vercel
│   └── src/seed.js        # 10 produits de départ + compte admin
└── scripts/vercel-secrets.sh  # Envoi des secrets à Vercel
```

## 1. Lancer en local

Prérequis : Node 18+ et une base MongoDB (Atlas ou locale).

```bash
# API — http://localhost:4000
cd server
cp .env.example .env     # puis remplir MONGODB_URI, JWT_SECRET, ADMIN_PASSWORD…
npm install
npm run dev
```

```bash
# Front — http://localhost:5173
cd client
cp .env.example .env     # VITE_API_URL=http://localhost:4000
npm install
npm run dev
```

Au premier démarrage, l'API crée les **10 produits** et le **compte admin** (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
`npm run seed` dans `server/` réinitialise le catalogue.

> Sur macOS le port 5000 est occupé par AirPlay : l'API utilise donc le port **4000**.

- Boutique : http://localhost:5173
- Back-office : http://localhost:5173/admin

## 2. Base de données (MongoDB Atlas)

1. Créer un cluster gratuit sur [cloud.mongodb.com](https://cloud.mongodb.com).
2. *Database Access* : créer un utilisateur. *Network Access* : autoriser `0.0.0.0/0` (nécessaire pour Vercel).
3. *Connect > Drivers* : copier l'URI dans `MONGODB_URI` (ajouter le nom de base, ex. `/maisonnette`).

## 3. Connexion Google (OAuth 2.0)

1. [Google Cloud Console](https://console.cloud.google.com) > créer un projet.
2. *APIs & Services > Écran de consentement OAuth* : type « Externe », renseigner le nom de l'app et l'email.
3. *Identifiants > Créer des identifiants > ID client OAuth* > type **Application Web**.
4. **Origines JavaScript autorisées** : `http://localhost:5173` et `https://maisonnette-shop.vercel.app`.
5. **URI de redirection autorisés** : les mêmes URL du front, plus l'URL de l'API (`http://localhost:4000`, `https://maisonnette-api.vercel.app`).
6. Copier le **Client ID** dans `server/.env` (`GOOGLE_CLIENT_ID`) **et** `client/.env` (`VITE_GOOGLE_CLIENT_ID`), et le **Client Secret** dans `server/.env` (`GOOGLE_CLIENT_SECRET`).

Fonctionnement : le bouton officiel « Se connecter avec Google » (`@react-oauth/google`) renvoie un *ID token* signé par Google ;
le back le vérifie avec `google-auth-library` (`POST /api/auth/google`), crée ou retrouve le client, puis renvoie un JWT.
Si le client avait déjà commandé en invité avec le même email, son historique lui est rattaché.

## 4. Paiement

L'interface de paiement propose **carte bancaire** et **paiement à la livraison**.
La carte est **simulée (mode démo)** : validation côté navigateur (algorithme de Luhn, date, CVC), et seuls la marque et les 4 derniers chiffres sont envoyés au serveur. Carte de test : `4242 4242 4242 4242`.

Pour encaisser réellement, remplacer la simulation par **Stripe Checkout** ou **Payment Intents** (le numéro de carte ne doit jamais transiter par notre serveur).

## 5. Déploiement (Vercel)

Le front **et** l'API sont sur Vercel, en deux projets :

| Projet | Dossier | URL |
|---|---|---|
| `maisonnette-shop` | `client/` | https://maisonnette-shop.vercel.app |
| `maisonnette-api` | `server/` | https://maisonnette-api.vercel.app |

L'API Express tourne en **fonction serverless** : `server/api/index.js` exporte l'app, `server/vercel.json` y redirige toutes les routes,
et la connexion MongoDB est ouverte une fois par instance (`init()` dans `src/app.js`). En local, `src/index.js` lance toujours `app.listen`.

Variables d'environnement :
- `maisonnette-shop` : `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`
- `maisonnette-api` : `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`

Les secrets s'envoient avec le script fourni (il demande l'URI Atlas, génère JWT et mot de passe admin, puis redéploie) :

```bash
bash scripts/vercel-secrets.sh
```

Redéployer après une modification :

```bash
cd server && npx vercel deploy --prod   # API
cd client && npx vercel deploy --prod   # boutique
```

> MongoDB Atlas : dans *Network Access*, autoriser `0.0.0.0/0`, car les fonctions Vercel n'ont pas d'IP fixe.

## API (résumé)

| Méthode | Route | Accès |
|---|---|---|
| GET | `/api/products`, `/api/products/:slug` | public |
| POST | `/api/orders` | public (invité ou client connecté) |
| POST | `/api/auth/google` | public |
| GET | `/api/auth/me` | client |
| POST | `/api/auth/admin/login` | public |
| GET | `/api/admin/stats` | admin |
| GET/POST/PUT/DELETE | `/api/admin/products` | admin |
| GET/PATCH | `/api/admin/orders` | admin |
| GET | `/api/admin/customers` | admin |
