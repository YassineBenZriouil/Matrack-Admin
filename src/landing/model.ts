// The parts of Mattrak's data contract this page shows, copied from the Matrack repo
// (shared/model.ts). Keep them in step when that file changes: the labels, the tones and the
// way a plate is laid out must look exactly like the app and the admin panel.

/** What the agent sees after a scan: one word. Signalé is an extra badge, never instead. */
export type DisplayStatus = 'Active' | 'Due' | 'Overdue' | 'Returned' | 'Available' | 'Unknown';
export type BadgeStatus = DisplayStatus | 'Reported';

/**
 * One-word French labels, as in the app. The page shows them through src/i18n/landing.ts, which
 * uses these for French and has the English ones. Keys stay English in the database.
 */
export const STATUS_LABELS: Record<BadgeStatus, string> = {
  Active: 'Actif',
  Due: 'Échéance',
  Overdue: 'Retard',
  Returned: 'Rendu',
  Available: 'Libre',
  Unknown: 'Inconnu',
  Reported: 'Signalé',
};

export type StatusTone = 'ok' | 'warn' | 'danger' | 'neutral';

export const STATUS_TONES: Record<BadgeStatus, StatusTone> = {
  Active: 'ok',
  Due: 'warn',
  Overdue: 'danger',
  Returned: 'neutral',
  Available: 'neutral',
  Unknown: 'neutral',
  Reported: 'warn',
};

/**
 * A plate laid out strictly left to right for display, as it is read on the plate. Without
 * this, "8421-أ-1" renders as "1-أ-8421": the bidi algorithm gives the line an RTL direction
 * and turns digits that follow an Arabic letter into Arabic numbers. A left-to-right isolate
 * (LRI ... PDI) fixes the direction, and an LRM after each Arabic letter keeps the following
 * digits in place. Use it wherever a plate is shown, prose included.
 */
export function plateForDisplay(plate: string): string {
  return `\u2066${plate.replace(/([\u0600-\u06FF\u0750-\u077F])/g, '$1\u200E')}\u2069`;
}
