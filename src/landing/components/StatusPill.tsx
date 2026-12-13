// A one-word status pill: Actif, Échéance, Retard, Rendu, Libre, Inconnu, or the Signalé badge.
// The page's only colour, like in the app and the admin panel: a tinted pill (never a fill)
// with a dot, green, orange, red or grey by meaning (--mt-tone-* in style/mt-tokens.css).
import { STATUS_LABELS, STATUS_TONES, type BadgeStatus } from '../model';

export default function StatusPill({ status, size = 'md' }: { status: BadgeStatus; size?: 'md' | 'lg' }) {
  return <span className={`pill pill-${size} tone-${STATUS_TONES[status]}`}>{STATUS_LABELS[status]}</span>;
}
