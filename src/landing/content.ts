// Page copy, in French like the product. Facts come from the Matrack repo (CLAUDE.md, README.md,
// shared/model.ts and the app's own strings); nothing here claims more than the app does. Keep
// it in step when that changes.
//
// - No repository link anywhere on the page. The only outbound links are the admin panel and
//   the author's site.
// - The app has no public build and no store listing: never a download button or a store badge.
// - Statuses are set by hand by the admin. Never say or suggest that Mattrak works out lateness.
// - Every plate goes through plateForDisplay (src/model.ts), via the Plate component.
// - French spacing: a no-break space (\u00a0) before a colon, a narrow one (\u202f) before ? ! ;
import type { IconName } from './components/Icon';
import type { BadgeStatus } from './model';

export const ADMIN_URL = '/admin';
export const ADMIN_HOST = 'ybz-matrack.vercel.app/admin';
export const AUTHOR_URL = 'https://ybz.vercel.app';
export const APP_VERSION = '2.0.0';

export const ADMIN_CTA = 'Ouvrir l’espace administrateur';
export const ADMIN_ONLY_NOTE = 'Réservé aux administrateurs de l’entreprise.';

/* ------------------------------------------------------------------- hero */

// No-break spaces keep "location de voitures" on one line when the label wraps on phones.
export const HERO_LABEL = 'Contrôle des plaques · Location\u00a0de\u00a0voitures';
// Shown on separate lines; the last one is muted.
export const TAGLINE = ['Chaque plaque,', 'son statut.'];
export const HERO_LEDE =
  'Mattrak est l’application des agents de terrain d’une société de location de voitures. Ils scannent une plaque avec le téléphone, ou la saisissent, et voient aussitôt la voiture, sa location et un statut en un mot, fixé par l’administrateur.';
export const HERO_META = ['iOS et Android', 'Fournie par l’entreprise à ses agents', `Version ${APP_VERSION}`];

// The hero's example result: the demo fixture 8421-أ-1 (shared/demo.ts), a Renault Clio whose
// rental the admin marked Overdue three days after its due date, with an open report.
export const HERO_SAMPLE = {
  plate: '8421-أ-1',
  statuses: ['Overdue', 'Reported'] as BadgeStatus[],
  rows: [
    { term: 'Véhicule', value: 'Renault Clio · Gris · 2021' },
    { term: 'Retour prévu', value: 'il y a 3 jours' },
  ],
  note: 'Un signalement est déjà ouvert pour ce véhicule.',
};

export const SAMPLE_NOTE = 'Exemple, avec des données fictives.';

/* -------------------------------------------------------- how it works */

export interface Item {
  icon: IconName;
  title: string;
  body: string;
}

export const STEPS: Item[] = [
  {
    icon: 'scan',
    title: 'Scanner ou saisir',
    body: 'L’agent photographie la plaque avec le téléphone, ou la tape en lettres latines ou arabes. La lecture se fait sur l’appareil.',
  },
  {
    icon: 'car',
    title: 'Voir le statut',
    body: 'La voiture, sa location en cours et un statut en un mot\u00a0: celui que l’administrateur a fixé.',
  },
  {
    icon: 'flag',
    title: 'Signaler',
    body: 'Si une voiture devrait déjà être rendue, l’agent la signale avec une note et sa position, si le téléphone l’autorise. L’administrateur le voit aussitôt.',
  },
  {
    icon: 'history',
    title: 'Retrouver',
    body: 'Chaque agent garde l’historique de ses scans, filtré par statut.',
  },
];

/* ---------------------------------------------------------------- screens */

export const SCREENS_LEDE =
  'L’app est sombre, claire ou automatique selon son réglage, et la caméra reste toujours sombre. Les captures suivent le thème de cette page.';
export const SAMPLE_DATA_NOTE = 'Les captures montrent des données fictives.';

/* --------------------------------------------------------------- statuses */

export interface StatusGroup {
  title: string;
  items: { status: BadgeStatus; body: string }[];
}

// README "Statuses", in the app's words.
export const STATUS_GROUPS: StatusGroup[] = [
  {
    title: 'Fixés par l’administrateur',
    items: [
      { status: 'Active', body: 'Loué, dans ses dates.' },
      { status: 'Due', body: 'Le retour est prévu maintenant.' },
      { status: 'Overdue', body: 'En retard\u00a0: la voiture doit être rendue.' },
      { status: 'Returned', body: 'Revenu à l’entreprise.' },
    ],
  },
  {
    title: 'Déduits par l’app',
    items: [
      { status: 'Available', body: 'Voiture connue, jamais louée.' },
      { status: 'Unknown', body: 'Plaque absente de la base.' },
    ],
  },
  {
    title: 'En plus du statut',
    items: [{ status: 'Reported', body: 'Tant qu’un signalement reste ouvert.' }],
  },
];

export const STATUS_LEDE =
  'L’administrateur choisit le statut de chaque location, et un agent ne peut jamais le changer. Mattrak ne le déduit pas des dates\u00a0: l’espace administrateur met seulement en évidence les locations dont la date de retour est passée.';

/* ---------------------------------------------------------------- reading */

export const READING_LEDE =
  'La plaque est lue sur l’appareil, sans service en ligne. La photo est supprimée juste après\u00a0: Mattrak ne garde que le texte.';

// One key per plate (normalizePlate): these three spellings find the same car.
export const SAME_KEY = {
  plates: ['12345-ب-6', '12345 B 6', '12345B6'],
  vehicle: 'Dacia Logan · Blanc',
  body: 'Tirets, espaces, lettre arabe ou latine\u00a0: Mattrak compare une clé normalisée, donc les trois saisies trouvent la même voiture.',
};

// The digits fallback, with the two demo cars that share their digits (shared/demo.ts).
export const SAME_DIGITS = {
  reading: '12345 | 6',
  title: 'Plusieurs véhicules correspondent aux chiffres',
  matches: [
    { plate: '12345-ب-6', vehicle: 'Dacia Logan · Blanc' },
    { plate: '12345-و-6', vehicle: 'Kia Picanto · Rouge' },
  ],
  body: 'La lecture a manqué la lettre. Aucune plaque ne correspond exactement, alors Mattrak propose les voitures qui ont les mêmes chiffres, et l’agent choisit la bonne.',
};

export const READING_POINTS: Item[] = [
  {
    icon: 'phone',
    title: 'Sur iPhone',
    body: 'Apple Vision lit la plaque en deux passes, latin puis arabe, et place la lettre arabe des plaques marocaines au bon endroit.',
  },
  {
    icon: 'phone',
    title: 'Sur Android',
    body: 'ML Kit lit la plaque sur le téléphone, mais pas la lettre arabe. La recherche par chiffres prend le relais.',
  },
  {
    icon: 'list',
    title: 'Plusieurs lectures',
    body: 'La meilleure lecture remplit le champ et les autres restent proposées. L’agent vérifie, corrige au besoin, puis cherche.',
  },
  {
    icon: 'type',
    title: 'Quatre écritures',
    body: 'Latin, japonais, chinois ou coréen, au choix. Sur iPhone, le latin lit aussi l’arabe.',
  },
  {
    icon: 'keyboard',
    title: 'Saisie manuelle',
    body: 'Sans photo, l’agent tape la plaque en lettres latines ou arabes.',
  },
  {
    icon: 'trash',
    title: 'Aucune photo gardée',
    body: 'La photo est supprimée dès qu’elle est lue. Seul le texte de la plaque est enregistré.',
  },
];

/* ------------------------------------------------------------------ admin */

export const ADMIN_LEDE =
  'L’espace administrateur gère les agents, les véhicules, les locations et leurs statuts, les signalements et les scans. Les listes se mettent à jour en direct.';

// The admin panel's pages (admin/src/components/Layout.tsx), in its order.
export const ADMIN_PAGES: Item[] = [
  {
    icon: 'overview',
    title: 'Aperçu',
    body: 'Les locations dont la date de retour est passée et les derniers signalements, mis en évidence.',
  },
  {
    icon: 'calendar',
    title: 'Locations',
    body: 'Le client, les dates et le statut de chaque location. Le statut se change à la main.',
  },
  {
    icon: 'car',
    title: 'Véhicules',
    body: 'Plaque, marque, modèle, couleur, année et notes. Changer une plaque met à jour ses locations et ses signalements ouverts.',
  },
  {
    icon: 'flag',
    title: 'Signalements',
    body: 'Chaque signalement avec sa note et la position de l’agent, quand elle est jointe. L’administrateur le marque comme résolu.',
  },
  {
    icon: 'users',
    title: 'Agents',
    body: 'Créer un compte, le désactiver, ou envoyer un email pour changer le mot de passe.',
  },
  {
    icon: 'scan',
    title: 'Scans',
    body: 'Tous les scans des agents, avec le statut affiché au moment du scan.',
  },
];

/* --------------------------------------------------------------- security */

export const SECURITY_LEDE = 'Chaque donnée est un texte, un nombre ou une date. Aucune image n’est stockée, nulle part.';

export interface Point {
  title: string;
  body: string;
}

export const SECURITY_POINTS: Point[] = [
  {
    title: 'Pas d’inscription',
    body: 'Seul l’administrateur crée les comptes. Un compte désactivé n’a plus accès aux données.',
  },
  {
    title: 'Des règles à chaque accès',
    body: 'Les règles de sécurité de Firestore contrôlent chaque lecture et chaque écriture. Un agent ne peut jamais changer un statut.',
  },
  {
    title: 'Chacun ses scans',
    body: 'Un agent ne voit que ses propres scans. L’administrateur les voit tous.',
  },
  {
    title: 'La position, si elle est autorisée',
    body: 'Elle n’est jointe à un signalement que si le téléphone l’autorise. Sinon, le signalement part sans.',
  },
];

export const FACTS: { term: string; value: string }[] = [
  { term: 'Application', value: 'iOS et Android' },
  { term: 'Administration', value: 'Navigateur web' },
  { term: 'Lecture des plaques', value: 'Sur le téléphone' },
  { term: 'Photos stockées', value: 'Aucune' },
  { term: 'Données', value: 'Firebase, offre gratuite' },
  { term: 'Version', value: APP_VERSION },
];

export const FACTS_NOTE =
  'Firebase Authentication et Cloud Firestore, sur l’offre gratuite Spark\u00a0: sans fonctions serveur ni stockage de fichiers.';

/* ----------------------------------------------------------------- access */

export const ACCESS_LEDE =
  'Mattrak n’est pas en vente et n’est pas sur les stores. L’entreprise fournit l’application à ses agents, et l’administrateur crée chaque compte.';

export const ACCESS_STEPS: Point[] = [
  {
    title: 'Recevoir l’application',
    body: 'L’entreprise la fournit à ses agents, sur iPhone ou Android.',
  },
  {
    title: 'Recevoir ses identifiants',
    body: 'L’administrateur crée le compte. Il n’y a pas d’inscription.',
  },
  {
    title: 'Se connecter',
    body: 'Email et mot de passe. En cas d’oubli, l’administrateur envoie un email pour en choisir un nouveau.',
  },
];
