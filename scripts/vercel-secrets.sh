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

echo "URI MongoDB Atlas (Database > Connect > Drivers), avec /maisonnette avant le ?"
read -rsp "MONGODB_URI : " MONGODB_URI; echo
[[ "$MONGODB_URI" == mongodb* ]] || { echo "URI invalide"; exit 1; }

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
