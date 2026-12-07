import { api } from './api.js';

/**
 * Attribution : d'où vient le visiteur ?
 * 1. Lien tracké : ?utm_source=instagram&utm_medium=bio&utm_campaign=noel (ou ?ref=tiktok)
 * 2. Navigateur intégré d'une appli (Instagram, TikTok, Facebook, Snapchat…) détecté via le user-agent
 * 3. Site d'origine (document.referrer) : google.com, youtube.com…
 * 4. Sinon : « direct »
 * On garde la dernière source non directe pendant 30 jours (localStorage), pour l'attribuer à la commande.
 */
const KEY = 'mn_attribution';
const TTL = 30 * 86400000;

const APP_UA = [
  ['instagram', /Instagram/i],
  ['tiktok', /musical_ly|BytedanceWebview|TikTok/i],
  ['facebook', /FBAN|FBAV|FB_IAB/i],
  ['snapchat', /Snapchat/i],
  ['pinterest', /Pinterest/i],
];

function detect() {
  const q = new URLSearchParams(window.location.search);
  const utm = q.get('utm_source') || q.get('ref') || q.get('source');
  if (utm) return { source: utm, medium: q.get('utm_medium') || undefined, campaign: q.get('utm_campaign') || undefined };

  const app = APP_UA.find(([, rx]) => rx.test(navigator.userAgent));
  if (app) return { source: app[0], medium: 'app' };

  try {
    const ref = document.referrer && new URL(document.referrer);
    if (ref && ref.host !== window.location.host) return { source: ref.host.replace(/^www\./, ''), medium: 'referral' };
  } catch { /* referrer illisible */ }

  return { source: 'direct' };
}

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && Date.now() - saved.at < TTL ? saved : null;
  } catch {
    return null;
  }
}

export function getAttribution() {
  const saved = read();
  return saved ? { source: saved.source, medium: saved.medium, campaign: saved.campaign } : { source: 'direct' };
}

/** À appeler au chargement de la boutique : mémorise la source et compte une visite par session. */
export function trackVisit() {
  const current = detect();
  const saved = read();
  if (current.source !== 'direct' || !saved) {
    try { localStorage.setItem(KEY, JSON.stringify({ ...current, at: Date.now() })); } catch { /* ignore */ }
  }

  try {
    if (sessionStorage.getItem('mn_visit')) return;
    sessionStorage.setItem('mn_visit', '1');
  } catch { /* navigation privée : on compte quand même */ }

  api('/track/visit', {
    method: 'POST',
    body: {
      attribution: current.source !== 'direct' ? current : getAttribution(),
      landing: window.location.pathname,
      device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
    },
  }).catch(() => {});
}
