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
//
// The captures themselves are of the French UI. Each shot's name, caption and alt text are in
// src/i18n/landing.ts (t.shots[id]), in English and French.
import type { LandingDict } from '../i18n/landing';
import type { IconName } from './components/Icon';
import type { Resolved } from './theme';

export type ShotKind = 'phone' | 'desktop';

export interface Shot {
  /**
   * Base file name, without the -dark / -light suffix and the extension. Also the key of the
   * shot's text (t.shots[id]): its name, caption and alt text.
   */
  id: keyof LandingDict['shots'];
  kind: ShotKind;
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
  { ...PHONE, id: 'app-login', icon: 'lock' },
  { ...PHONE, id: 'app-home', icon: 'home' },
  { ...PHONE, id: 'app-scan', icon: 'scan' },
  { ...PHONE, id: 'app-car', icon: 'car' },
  { ...PHONE, id: 'app-report', icon: 'flag' },
  { ...PHONE, id: 'app-history', icon: 'history' },
];

export const ADMIN_SHOT: Shot = {
  ...DESKTOP,
  id: 'admin-overview',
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
