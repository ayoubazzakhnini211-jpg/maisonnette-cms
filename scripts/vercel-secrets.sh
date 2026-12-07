#!/usr/bin/env bash
# Envoie les secrets de l'API (projet Vercel « maisonnette-api ») puis la redéploie.
# Usage, depuis la racine du projet :  bash scripts/vercel-secrets.sh
set -euo pipefail
cd "$(dirname "$0")/../server"

vercel() { npx -y vercel@latest "$@"; }
put() { # put NOM VALEUR : remplace la variable en production
  vercel env rm "$1" production --yes >/dev/null 2>&1 || true
  printf '%s' "$2" | vercel env add "$1" production >/dev/null
  echo "✓ $1"
}

# Cluster Atlas « crm-cluster », utilisateur « maisonnette » (droit readWrite sur la base maisonnette)
ATLAS_HOST="crm-cluster.m38zuts.mongodb.net"
if [[ -z "${MONGODB_URI:-}" ]]; then
  read -rsp "Mot de passe de l'utilisateur Atlas « maisonnette » : " DB_PASSWORD; echo
  [[ -n "$DB_PASSWORD" ]] || { echo "Mot de passe vide"; exit 1; }
  ENC=$(DB_PASSWORD="$DB_PASSWORD" node -e "process.stdout.write(encodeURIComponent(process.env.DB_PASSWORD))")
  MONGODB_URI="mongodb+srv://maisonnette:${ENC}@${ATLAS_HOST}/maisonnette?retryWrites=true&w=majority&appName=crm-cluster"
fi
echo "Test de connexion à Atlas…"
MONGODB_URI="$MONGODB_URI" node --input-type=module -e "
import mongoose from 'mongoose';
try { await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 }); await mongoose.connection.db.collection('ping').findOne(); console.log('✓ Connexion Atlas OK'); process.exit(0); }
catch (e) { console.error('✗ Connexion impossible :', e.message); process.exit(1); }" || exit 1

read -rp "Client ID Google (Entrée pour passer) : " GOOGLE_CLIENT_ID

JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
ADMIN_PASSWORD=$(node -e "console.log(require('crypto').randomBytes(9).toString('base64url'))")

put MONGODB_URI "$MONGODB_URI"
put JWT_SECRET "$JWT_SECRET"
put ADMIN_PASSWORD "$ADMIN_PASSWORD"
if [[ -n "$GOOGLE_CLIENT_ID" ]]; then
  put GOOGLE_CLIENT_ID "$GOOGLE_CLIENT_ID"
  (cd ../client && vercel env rm VITE_GOOGLE_CLIENT_ID production --yes >/dev/null 2>&1 || true
   printf '%s' "$GOOGLE_CLIENT_ID" | vercel env add VITE_GOOGLE_CLIENT_ID production >/dev/null && echo "✓ VITE_GOOGLE_CLIENT_ID")
fi

echo "Redéploiement de l'API…"
vercel deploy --prod --yes >/dev/null
if [[ -n "$GOOGLE_CLIENT_ID" ]]; then
  echo "Redéploiement de la boutique…"
  (cd ../client && vercel deploy --prod --yes >/dev/null)
fi

echo
echo "Terminé. Back-office : https://maisonnette-shop.vercel.app/admin"
echo "  Email        : admin@maisonnette.shop"
echo "  Mot de passe : $ADMIN_PASSWORD   (note-le, il n'est affiché qu'une fois)"
