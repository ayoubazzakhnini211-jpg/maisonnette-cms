const TONES = {
  nouvelle: 'info',
  confirmée: 'brand',
  expédiée: 'warn',
  livrée: 'ok',
  annulée: 'bad',
  payé: 'ok',
  'en attente': 'warn',
  remboursé: 'bad',
};

export default function StatusBadge({ status }) {
  return <span className={`status status-${TONES[status] || 'info'}`}>{status}</span>;
}
