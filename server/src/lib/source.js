/**
 * Normalise une source de trafic (utm_source, referrer ou appli détectée) en une clé stable.
 * ex. « IG », « insta », « l.instagram.com » → « instagram ».
 */
const ALIASES = [
  ['instagram', /insta|^ig$|instagram/],
  ['tiktok', /tiktok|^tt$|musical_ly|bytedance/],
  ['facebook', /facebook|^fb$|fb\.|messenger/],
  ['google', /google|^gads$|adwords/],
  ['youtube', /youtube|youtu\.be|^yt$/],
  ['snapchat', /snapchat|^snap$/],
  ['pinterest', /pinterest|pin\.it/],
  ['whatsapp', /whatsapp|^wa$|wa\.me/],
  ['twitter', /twitter|^x$|x\.com|t\.co/],
  ['email', /e-?mail|newsletter|mailchimp|klaviyo/],
  ['direct', /^direct$|^\(direct\)$|^none$/],
];

export const SOURCES = [...ALIASES.map(([k]) => k), 'autre'];

export function normalizeSource(raw) {
  const s = String(raw || '').trim().toLowerCase().slice(0, 60);
  if (!s) return 'direct';
  for (const [key, rx] of ALIASES) if (rx.test(s)) return key;
  return 'autre';
}

export const clean = (v, max = 80) => (v ? String(v).trim().slice(0, max) : undefined);

/** Lit l'objet « attribution » envoyé par le navigateur. */
export function readAttribution(a = {}) {
  return {
    source: normalizeSource(a.source),
    medium: clean(a.medium, 40),
    campaign: clean(a.campaign, 80),
  };
}
