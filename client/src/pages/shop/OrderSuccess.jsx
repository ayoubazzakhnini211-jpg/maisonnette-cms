import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import GoogleButton from '../../components/GoogleButton.jsx';
import { money } from '../../utils.js';

export default function OrderSuccess() {
  const { number } = useParams();
  const { state } = useLocation();
  const { customer } = useAuth();

  return (
    <div className="container section success">
      <div className="card success-card">
        <div className="success-icon" aria-hidden="true">✓</div>
        <h1>Merci pour votre commande !</h1>
        <p className="lead">Commande <strong>{number}</strong> enregistrée.</p>
        {state && (
          <p className="muted">
            {state.payment?.method === 'card'
              ? <>Paiement de <strong>{money(state.total)}</strong> accepté.</>
              : <>Vous réglerez <strong>{money(state.total)}</strong> au livreur.</>}
            {' '}Conservez ce numéro : il vous sera demandé pour le suivi.
          </p>
        )}
        <div className="steps">
          <div className="done"><span>1</span>Commande reçue</div>
          <div><span>2</span>Préparation</div>
          <div><span>3</span>Expédition</div>
          <div><span>4</span>Livraison</div>
        </div>

        {!customer && (
          <div className="loyalty">
            <h3>Suivez votre commande en un clic</h3>
            <p className="small muted">Connectez-vous avec le même email pour retrouver cette commande et commander plus vite la prochaine fois.</p>
            <GoogleButton />
          </div>
        )}
        <Link to={customer ? '/compte' : '/'} className="btn btn-ghost">{customer ? 'Voir mes commandes' : 'Continuer mes achats'}</Link>
      </div>
    </div>
  );
}
