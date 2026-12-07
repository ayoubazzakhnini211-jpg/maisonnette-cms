import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokens } from '../api.js';

const AuthContext = createContext(null);

/** Session client (connexion Google) — distincte de la session admin. */
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(!!tokens.get('customer'));

  const refresh = useCallback(async () => {
    if (!tokens.get('customer')) return;
    try {
      const data = await api('/auth/me');
      setCustomer(data.customer);
      setOrders(data.orders);
    } catch {
      tokens.set('customer', null);
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const loginWithGoogle = async (credential) => {
    const data = await api('/auth/google', { method: 'POST', body: { credential } });
    tokens.set('customer', data.token);
    setCustomer(data.customer);
    refresh();
    return data.customer;
  };

  const logout = () => {
    tokens.set('customer', null);
    setCustomer(null);
    setOrders([]);
  };

  return (
    <AuthContext.Provider value={{ customer, orders, loading, loginWithGoogle, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
