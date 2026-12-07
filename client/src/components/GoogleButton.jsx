import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_CLIENT_ID } from '../api.js';

/**
 * Bouton officiel « Se connecter avec Google » (Google Identity Services).
 * Google renvoie un ID token (credential) que le back vérifie avant d'ouvrir la session.
 */
export default function GoogleButton({ onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState('');

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="alert alert-warn small">
        Connexion Google non configurée : ajoutez <code>VITE_GOOGLE_CLIENT_ID</code> dans <code>client/.env</code>
        {' '}et <code>GOOGLE_CLIENT_ID</code> dans <code>server/.env</code>.
      </div>
    );
  }

  return (
    <div className="google-btn">
      <GoogleLogin
        onSuccess={async ({ credential }) => {
          setError('');
          try {
            const customer = await loginWithGoogle(credential);
            onSuccess?.(customer);
          } catch (e) {
            setError(e.message);
          }
        }}
        onError={() => setError('La connexion Google a échoué. Réessayez.')}
        text="continue_with"
        shape="pill"
        size="large"
        locale="fr"
        width="320"
      />
      {error && <p className="error small">{error}</p>}
    </div>
  );
}
