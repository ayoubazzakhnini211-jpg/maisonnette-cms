/**
 * Informations commerciales affichées sur la boutique.
 * ⚠️ À faire correspondre à TA politique réelle (délais transporteur, durée de retour) avant de vendre.
 */
import { FREE_SHIPPING_FROM } from './utils.js';

export const STORE = {
  name: 'Maisonnette',
  shippingDays: '3 à 7 jours ouvrés',
  returnDays: 30,
  freeShippingFrom: FREE_SHIPPING_FROM,
};

export const FAQ = [
  {
    q: 'Puis-je payer à la livraison ?',
    a: 'Oui. Choisissez « Paiement à la livraison » au moment de commander : vous réglez en espèces au livreur, à la réception du colis.',
  },
  {
    q: 'Quels sont les délais de livraison ?',
    a: `Comptez ${STORE.shippingDays} après la confirmation de votre commande. Le livreur vous appelle avant de passer.`,
  },
  {
    q: 'Dois-je créer un compte pour commander ?',
    a: 'Non. Le bouton « Acheter » vous amène directement au paiement. Vous pouvez ensuite vous connecter avec Google pour retrouver vos commandes.',
  },
  {
    q: 'Et si le produit ne me convient pas ?',
    a: `Vous disposez de ${STORE.returnDays} jours après réception pour nous le retourner. Contactez-nous et nous vous indiquons la marche à suivre.`,
  },
];
