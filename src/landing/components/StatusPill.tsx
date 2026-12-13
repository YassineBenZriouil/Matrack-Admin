// A one-word status pill: Active, Due, Overdue, Returned, Available, Unknown, or the Reported
// badge, in the page language (src/i18n/landing.ts).
// The page's only colour, like in the app and the admin panel: a tinted pill (never a fill)
// with a dot, green, orange, red or grey by meaning (--mt-tone-* in style/mt-tokens.css).
import { useI18n } from '../../i18n/landing';
import { STATUS_TONES, type BadgeStatus } from '../model';

export default function StatusPill({ status, size = 'md' }: { status: BadgeStatus; size?: 'md' | 'lg' }) {
  const { t } = useI18n();
  return <span className={`pill pill-${size} tone-${STATUS_TONES[status]}`}>{t.status[status]}</span>;
}
