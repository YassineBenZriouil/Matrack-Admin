# Setup

The admin panel talks to the same Firebase project as the mobile app. The Firebase project itself (Email/Password sign-in, Firestore, the security rules and the scans index) is set up and deployed from [Matrack-Mobile](https://github.com/YassineBenZriouil/Matrack-Mobile), see its `docs/SETUP.md`. This guide covers the panel only.

## 1. Create the first admin by hand

The panel needs an admin to sign in, so create the first one in the Firebase console.

1. **Authentication > Users > Add user**: enter an email and a password, then copy the new user's **UID**.
2. **Firestore Database > Start collection** `users`, and add a document whose **document ID is that UID** (not an auto-ID):

   | Field       | Type      | Value                     |
   | ----------- | --------- | ------------------------- |
   | `email`     | string    | the same email            |
   | `firstName` | string    | e.g. `Admin`              |
   | `lastName`  | string    | e.g. `Mattrak`            |
   | `role`      | string    | `admin`                   |
   | `active`    | boolean   | `true` (a boolean, not the string `"true"`) |
   | `createdAt` | timestamp | now                       |

The rules check `role == "admin"` and `active == true` on `users/{uid}`, so the document ID, the types and the spelling must match exactly. Further admins and agents can then be created from the panel. An admin can't deactivate themselves, remove their own admin role, or delete their own profile, so the last admin can't lock everyone out.

## 2. Run the panel locally

```bash
npm install
cp .env.example .env    # the six VITE_FIREBASE_* values: the project's web app config
npm run dev             # http://localhost:5174
```

Demo mode needs no Firebase: `VITE_DEMO=1 npm run dev`, or `?demo=1` in the URL on the dev server (`?demo=0` turns it off). It signs in a made-up admin with in-memory data; writes change only that data and no e-mails are sent.

**Statuses are set by hand.** The admin picks Active, Due, Overdue or Returned for each rental (Actif, Échéance, Retard, Rendu in French; the panel is in English by default, with an EN | FR switch). Nothing is computed from dates; the panel only highlights rentals whose due date has passed. Cars show the same status as in the app: **Returned** (Rendu) when the last rental was returned, **Available** (Libre) when the car was never rented.

**Existing vehicles:** the app finds a vehicle by its `plateKey` and, when OCR misses the letters, by its `plateDigits`. Vehicle documents created before these fields existed don't have them. Use the Vehicles page's maintenance button once to fill them in; it also updates the `plateKey` copied onto each rental.

## 3. Deploy on Vercel

The hosted panel is at <https://ybz-matrack.vercel.app/admin> (Vercel project `ybz-matrack`).

1. **Project settings:** Root Directory `.`, framework Vite. `vercel.json` sets the install (`npm ci`), the build (`npm run build`) and the output (`dist`), plus the SPA rewrite and the security headers (CSP, HSTS, `X-Frame-Options: DENY`, …).
2. **Environment variables:** there is no `.env` on Vercel. Add the six `VITE_FIREBASE_*` variables from `.env.example` as project environment variables.
3. **Deploy:** `vercel link` once, then `vercel deploy --prod`.
4. **Authorized domain:** in the Firebase console, **Authentication > Settings > Authorized domains**, add `ybz-matrack.vercel.app`. Without it, signing in from the hosted panel fails.

The CSP allows the theme script in `index.html` by its hash. After editing that script, recompute the hash (the command is in `CLAUDE.md`) and replace it in `script-src` in `vercel.json`.
