// Every capture on the page, in one list: six phone screens of the app and one desktop window
// of the admin panel. Each comes in a dark and a light version that follow the page theme:
//
//   public/media/<id>-dark.webp     public/media/<id>-light.webp
//
// Until both files of a shot are in public/media/, the page draws a neutral placeholder frame
// (a phone or a browser outline with the screen's name) and requests no image at all. The list
// of files present is read when the build starts (vite.config.ts), so adding the captures and
// rebuilding is the whole swap.
//
// Captures use sample data only (the app's demo mode, EXPO_PUBLIC_DEMO=1, and the admin's,
// VITE_DEMO=1). Convert them to WebP, for example `cwebp -q 82 -m 6 in.png -o out.webp`, and set
// width and height below to their real pixel size. The camera view itself is always dark in the
// app: if app-scan shows the camera rather than the "Plaque détectée" form, save the same capture
// under both names.
import type { IconName } from './components/Icon';
import type { Resolved } from './theme';

export type ShotKind = 'phone' | 'desktop';

export interface Shot {
  /** Base file name, without the -dark / -light suffix and the extension. */
  id: string;
  kind: ShotKind;
  /** The screen's name: under the frame, and inside the placeholder. */
  title: string;
  caption: string;
  /** What the capture shows, for screen readers (used once the capture is there). */
  alt: string;
  /** Drawn in the placeholder frame. */
  icon: IconName;
  /** Real pixel size of the capture. */
  width: number;
  height: number;
}

// An iPhone screenshot, and a 1440 x 900 window captured at 2x.
const PHONE = { kind: 'phone', width: 1206, height: 2622 } as const;
const DESKTOP = { kind: 'desktop', width: 2880, height: 1800 } as const;

export const PHONE_SHOTS: Shot[] = [
  {
    ...PHONE,
    id: 'app-login',
    title: 'Connexion',
    caption: 'Email et mot de passe fournis par l’entreprise. Pas d’inscription.',
    alt: 'L’écran de connexion de Mattrak : email, mot de passe et le bouton Se connecter.',
    icon: 'lock',
  },
  {
    ...PHONE,
    id: 'app-home',
    title: 'Accueil',
    caption: 'Scanner une plaque ou la saisir, et les scans du jour.',
    alt: 'L’accueil de Mattrak : Scanner une plaque, Saisie manuelle, le nombre de scans et de retards du jour, et les scans récents.',
    icon: 'home',
  },
  {
    ...PHONE,
    id: 'app-scan',
    title: 'Scanner',
    caption: 'La plaque lue remplit le champ, les autres lectures restent proposées.',
    alt: 'Le scanner de Mattrak : la plaque détectée, prête à être vérifiée, et les autres lectures proposées en dessous.',
    icon: 'scan',
  },
  {
    ...PHONE,
    id: 'app-car',
    title: 'Fiche véhicule',
    caption: 'La voiture, sa location et son statut en un mot.',
    alt: 'La fiche d’un véhicule : la plaque, son statut, la marque, le modèle et la couleur, puis la location en cours.',
    icon: 'car',
  },
  {
    ...PHONE,
    id: 'app-report',
    title: 'Signalement',
    caption: 'Une note et la position, si le téléphone l’autorise.',
    alt: 'Le signalement d’un véhicule : une note facultative, la position jointe et le bouton Envoyer le signalement.',
    icon: 'flag',
  },
  {
    ...PHONE,
    id: 'app-history',
    title: 'Historique',
    caption: 'Les scans de l’agent, filtrés par statut.',
    alt: 'L’historique des scans de l’agent, avec les filtres Tous, Retard, Échéance, Actif, Inconnu et Autres.',
    icon: 'history',
  },
];

export const ADMIN_SHOT: Shot = {
  ...DESKTOP,
  id: 'admin-overview',
  title: 'Espace administrateur',
  caption: 'L’aperçu : les échéances dépassées et les derniers signalements.',
  alt: 'L’aperçu de l’espace administrateur de Mattrak : les compteurs, les échéances dépassées et les derniers signalements, avec la navigation à gauche.',
  icon: 'window',
};

export const ALL_SHOTS: Shot[] = [...PHONE_SHOTS, ADMIN_SHOT];

const PRESENT = new Set<string>(__MEDIA_FILES__);

export function shotFile(shot: Shot, theme: Resolved): string {
  return `${shot.id}-${theme}.webp`;
}

/** Both files of the shot are in public/media/. */
export function isReady(shot: Shot): boolean {
  return PRESENT.has(shotFile(shot, 'dark')) && PRESENT.has(shotFile(shot, 'light'));
}

/** At least one capture is on the page, so the sample-data note applies. */
export const ANY_READY = ALL_SHOTS.some(isReady);
