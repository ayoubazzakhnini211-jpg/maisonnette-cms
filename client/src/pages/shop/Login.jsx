import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import GoogleButton from '../../components/GoogleButton.jsx';

export default function Login() {
  const { customer } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('suite') || '/compte';

  if (customer) return <Navigate to={next} replace />;

  return (
    <div className="container section auth-page">
      <div className="card auth-card">
        <h1>Se connecter</h1>
        <p className="muted">Retrouvez vos commandes, suivez vos livraisons et commandez encore plus vite.</p>
        <GoogleButton onSuccess={() => navigate(next, { replace: true })} />
        <ul className="checks small">
          <li>Vos infos de livraison pré-remplies</li>
          <li>L’historique et le suivi de vos commandes</li>
          <li>Des offres réservées aux clients fidèles</li>
        </ul>
        <p className="tiny muted">Pas envie de créer un compte ? Aucun problème : le bouton « Acheter » fonctionne sans connexion.</p>
      </div>
    </div>
  );
}
