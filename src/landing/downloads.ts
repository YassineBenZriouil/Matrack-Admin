// The app's download links, in one place: the landing page's "Get the app" section
// (#telechargement in App.tsx) reads them from here and nowhere else.
//
// The files are EAS builds of Matrack-Mobile hosted on expo.dev. Use the build's direct artifact
// URL (https://expo.dev/artifacts/eas/....apk or .ipa), not its build page, which needs an Expo
// login. These links EXPIRE: about 14 days for an Android build and about 30 days for an iOS
// one. When a link is about to run out, make a new build, paste its artifact URL here, update
// `size` and `updated`, then rebuild and deploy the site.
//
// A `null` url means "no build to offer": that button, and its QR code, are not drawn at all,
// and the card says "Not available yet" instead. Never leave a dead or placeholder link here:
// set the url back to null when a build is gone.

export interface Download {
  /** Direct link to the file on expo.dev, or null when there is no build to offer. */
  url: string | null;
  /** The file's name, shown under the button. */
  file: string;
  /** Size in megabytes, shown under the button in the page's language ("92 MB", "92 Mo"). */
  size?: number;
}

export interface Downloads {
  android: Download & { file: 'Mattrak.apk' };
  ios: Download & { file: 'Mattrak.ipa' };
  /** The day these builds were made, as YYYY-MM-DD. Shown only while a url is set. */
  updated: string;
}

export const DOWNLOADS: Downloads = {
  android: {
    url: 'https://expo.dev/artifacts/eas/pXFw0m0UCcRpk_maVN9dz4PEUutHHPysrQ5gUeq0YY8.apk',
    file: 'Mattrak.apk',
    size: 82,
  },
  ios: {
    url: 'https://expo.dev/artifacts/eas/aVf9SlIUZ0hE92DuhOjB946XkMaPceV4s4APBoAR5rs.ipa',
    file: 'Mattrak.ipa',
    size: 14,
  },
  updated: '2026-12-23',
};
