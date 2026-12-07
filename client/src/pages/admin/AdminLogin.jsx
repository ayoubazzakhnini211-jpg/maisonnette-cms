import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, tokens } from '../../api.js';
import { Logo } from '../../components/ShopLayout.jsx';
import '../../admin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await api('/auth/admin/login', { method: 'POST', body: { email, password }, as: 'admin' });
      tokens.set('admin', token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={submit}>
        <Logo />
        <h1>Back-office</h1>
        <p className="muted small">Accès réservé à l’administrateur.</p>
        <label className="field">
          <span className="field-label">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label className="field">
          <span className="field-label">Mot de passe</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <div className="alert alert-error small">{error}</div>}
        <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>
        <a href="/" className="small muted center">← Retour à la boutique</a>
      </form>
    </div>
  );
}
