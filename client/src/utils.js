const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' });
export const money = (n) => fmt.format(Number(n) || 0);

export const FREE_SHIPPING_FROM = 50;
export const SHIPPING_FEE = 4.9;
const round = (n) => Math.round(n * 100) / 100;

/** Même règle que le serveur : offre « lot » (ex. 2 pour 39 $). */
export function linePrice(product, qty) {
  const b = product.bundle;
  if (b?.qty && b?.price && qty >= b.qty) {
    return round(Math.floor(qty / b.qty) * b.price + (qty % b.qty) * product.price);
  }
  return round(qty * product.price);
}

export const discountPct = (p) =>
  p.compareAtPrice > p.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
export const formatDateTime = (d) =>
  new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------- Carte bancaire (validation côté navigateur uniquement) ---------- */
export const onlyDigits = (s) => s.replace(/\D/g, '');

export function cardBrand(number) {
  const n = onlyDigits(number);
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  return '';
}

export function luhn(number) {
  const n = onlyDigits(number);
  if (n.length < 13 || n.length > 19) return false;
  let sum = 0;
  let dbl = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = +n[i];
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export const formatCardNumber = (v) => onlyDigits(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
export function formatExpiry(v) {
  const d = onlyDigits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}
export function expiryValid(v) {
  const [mm, yy] = v.split('/').map(Number);
  if (!mm || mm > 12 || yy === undefined || Number.isNaN(yy)) return false;
  const end = new Date(2000 + yy, mm, 1);
  return end > new Date();
}
