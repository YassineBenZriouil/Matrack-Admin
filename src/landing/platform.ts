// The visitor's platform, read once from the user agent. The "Get the app" section puts the
// matching card first and marks it; on a computer it shows a QR code next to each download
// button instead. The page is rendered in the browser only, so `navigator` is always there.
export type Platform = 'android' | 'ios' | 'desktop';

function detect(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  // iPadOS asks for desktop sites and says "Macintosh"; a Mac has no touch screen.
  if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
  return 'desktop';
}

export const PLATFORM: Platform = detect();
