export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const TOKENS = { customer: 'mn_customer_token', admin: 'mn_admin_token' };

export const tokens = {
  get: (kind) => {
    try { return localStorage.getItem(TOKENS[kind]); } catch { return null; }
  },
  set: (kind, value) => {
    try { value ? localStorage.setItem(TOKENS[kind], value) : localStorage.removeItem(TOKENS[kind]); } catch { /* navigation privée */ }
  },
};

/**
 * Petit client HTTP. `as` choisit le jeton envoyé : 'customer' (boutique) ou 'admin' (back-office).
 */
export async function api(path, { method = 'GET', body, as = 'customer' } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokens.get(as);
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Impossible de joindre le serveur. Vérifiez que l’API est démarrée.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Erreur ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}
