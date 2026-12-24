// The page's structure: links, order, icons, plates and statuses. Every word on the page lives
// in src/i18n/landing.ts (English by default, French available), keyed by the names used here.
// Facts come from the Matrack repo (CLAUDE.md, README.md, shared/model.ts and the app's own
// strings); nothing on the page claims more than the app does. Keep it in step when that changes.
//
// - No repository link anywhere on the page. The only outbound links are the admin panel, the
//   author's site, the app's download files on expo.dev and the two iPhone install tools.
// - The app has no store listing, so never a store badge. Agents download it from the "Get the
//   app" section (#telechargement): its links live in src/landing/downloads.ts only, and a
//   button is drawn only while its link is set.
// - Statuses are set by hand by the admin. Never say or suggest that Mattrak works out lateness.
// - Every plate goes through plateForDisplay (src/model.ts), via the Plate component.
import type { LandingDict } from '../i18n/landing';
import type { IconName } from './components/Icon';
import type { BadgeStatus } from './model';

export const ADMIN_URL = '/admin';
export const ADMIN_HOST = 'matrack.benzriouil.com/admin';
export const AUTHOR_URL = 'https://yassine.benzriouil.com';
export const APP_VERSION = '2.0.0';

/* ------------------------------------------------------------------- hero */

// The hero's example result: the demo fixture 8421-أ-1 (shared/demo.ts), a Renault Clio whose
// rental the admin marked Overdue three days after its due date, with an open report.
export const HERO_SAMPLE = {
  plate: '8421-أ-1',
  statuses: ['Overdue', 'Reported'] as BadgeStatus[],
  rows: ['vehicle', 'due'] as (keyof LandingDict['hero']['sampleRows'])[],
};

/* -------------------------------------------------------- how it works */

export interface Item<K extends string> {
  key: K;
  icon: IconName;
}

export const STEPS: Item<keyof LandingDict['how']['steps']>[] = [
  { key: 'scan', icon: 'scan' },
  { key: 'status', icon: 'car' },
  { key: 'report', icon: 'flag' },
  { key: 'history', icon: 'history' },
];

/* --------------------------------------------------------------- statuses */

// README "Statuses", in the app's words.
export const STATUS_GROUPS: { key: keyof LandingDict['statuses']['groups']; items: BadgeStatus[] }[] = [
  { key: 'admin', items: ['Active', 'Due', 'Overdue', 'Returned'] },
  { key: 'app', items: ['Available', 'Unknown'] },
  { key: 'extra', items: ['Reported'] },
];

/* ---------------------------------------------------------------- reading */

// One key per plate (normalizePlate): these three spellings find the same car.
export const SAME_KEY_PLATES = ['12345-ب-6', '12345 B 6', '12345B6'];

// The digits fallback, with the two demo cars that share their digits (shared/demo.ts).
export const SAME_DIGITS = {
  reading: '12345 | 6',
  matches: [
    { plate: '12345-ب-6', vehicle: 'logan' },
    { plate: '12345-و-6', vehicle: 'picanto' },
  ] as { plate: string; vehicle: keyof LandingDict['reading']['matchVehicles'] }[],
};

export const READING_POINTS: Item<keyof LandingDict['reading']['points']>[] = [
  { key: 'iphone', icon: 'phone' },
  { key: 'android', icon: 'phone' },
  { key: 'several', icon: 'list' },
  { key: 'scripts', icon: 'type' },
  { key: 'manual', icon: 'keyboard' },
  { key: 'noPhoto', icon: 'trash' },
];

/* ------------------------------------------------------------------ admin */

// The admin panel's pages (src/components/Layout.tsx), in its order.
export const ADMIN_PAGES: Item<keyof LandingDict['admin']['pages']>[] = [
  { key: 'overview', icon: 'overview' },
  { key: 'rentals', icon: 'calendar' },
  { key: 'vehicles', icon: 'car' },
  { key: 'reports', icon: 'flag' },
  { key: 'agents', icon: 'users' },
  { key: 'scans', icon: 'scan' },
];

/* --------------------------------------------------------------- security */

export const SECURITY_POINTS: (keyof LandingDict['security']['points'])[] = [
  'noSignup',
  'rules',
  'ownScans',
  'location',
];

export const FACTS: (keyof LandingDict['security']['facts'])[] = ['app', 'admin', 'reading', 'photos', 'data'];

/* --------------------------------------------------------------- download */

// The install steps of each card, in order. The links themselves are in downloads.ts.
export const ANDROID_STEPS: (keyof LandingDict['download']['android']['steps'])[] = ['open', 'allow', 'install'];
export const IOS_STEPS: (keyof LandingDict['download']['ios']['steps'])[] = ['sideload', 'devMode', 'refresh'];

// The two tools that install an IPA with a free Apple ID (named in the first iPhone step).
export const SIDELOAD_TOOLS = {
  altstore: { name: 'AltStore', url: 'https://altstore.io' },
  sideloadly: { name: 'Sideloadly', url: 'https://sideloadly.io' },
} as const;

/* ----------------------------------------------------------------- access */

export const ACCESS_STEPS: (keyof LandingDict['access']['steps'])[] = ['receiveApp', 'receiveLogin', 'logIn'];
