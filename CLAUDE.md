# Mattrak Web

The web admin panel of Mattrak, a plate-checking app for one car-rental company. The admin manages agents, vehicles, rentals and their statuses, reports and scans. Field agents use the mobile app in [Matrack-Mobile](https://github.com/YassineBenZriouil/Matrack-Mobile) (`~/Documents/Pro/Matrack`).

Vite 8 + React 19 + React Router 8 + strict TypeScript, Firebase JS SDK 13 (Auth + Firestore, free Spark plan). Version 2.0.0. One site at https://ybz-matrack.vercel.app (Vercel project `ybz-matrack`) holds two apps:

- **The landing page at `/`** (`src/landing/`, entry `src/landing/main.tsx`).
- **The admin dashboard under `/admin`** (everything else in `src/`, entry `src/admin-main.tsx`; React Router `basename="/admin"`, login at `/admin/connexion`).

`src/main.tsx` picks one by path and lazy-loads it, so each page loads only its own global styles. Links between the two are plain `<a>` (a full page load), never client-side navigation. The landing captures live in `public/media/` (listed at build time into `__MEDIA_FILES__`).

The product is called **Mattrak**, while the repos and Vercel URLs are called **Matrack**. Both spellings are intentional, so don't "fix" either one. Author: Yassine Ben Zriouil.

## Rules

- **TypeScript only**, configs included (`vite.config.ts`, `eslint.config.ts`).
- **Markdown filenames are uppercase** (`CLAUDE.md`, `README.md`, `docs/SETUP.md`).
- **The YBZ Design System is the source of truth for UI** (`~/Documents/Pro/YBZ-Design-System`). Never edit `src/style/ybz-tokens.css`; product values go in `src/style/mt-tokens.css`.
- **Work on `main`; never create branches.** Commit messages describe the change only, with no AI attribution. Never put the owner's email anywhere.
- **Everything stays free:** no Cloud Functions, no Storage.
- **Rental statuses are set by hand and never computed from dates.** `looksLate` (`src/pages/Rentals.tsx`) and `needsAttention` (`src/pages/Overview.tsx`) only highlight. Car statuses use `currentRental` + `displayStatus` from `shared/model.ts`, exactly like the app.
- **All UI text is in French.** Status keys stay English in the database.
- **`shared/` is a byte-identical copy** of Matrack-Mobile's `shared/` (the canonical one). Never edit it here: change it in Matrack-Mobile, then from that repo run `rsync -a --delete shared/ ../Matrack-Admin/shared/`. It is imported as `@shared/...`.
- **Firestore rules and indexes live in Matrack-Mobile** (`firestore.rules`, `firestore.indexes.json`, `rules-tests/`) and are deployed from there. Every read and write here must pass them; when a panel write changes shape, update the rules and their tests there in the same step.

## Commands

```bash
npm run dev          # Vite on http://localhost:5174
npm run typecheck    # tsc -b
npm run lint         # eslint .
npm run build        # tsc -b && vite build  ->  dist
VITE_DEMO=1 npm run dev   # demo mode (or ?demo=1 in the URL, dev server only)
```

- **Env:** `.env` at the repo root (copy `.env.example`) holds the six `VITE_FIREBASE_*` web-config values. They are public identifiers; access is enforced by the rules. On Vercel they are project env vars.

## Architecture

- **`src/App.tsx`:** the `/connexion` login, then an `AdminOnly` layout route: `/` Aperçu, `/locations`, `/vehicules`, `/signalements`, `/agents`, `/scans`.
- **`src/lib/auth.tsx`:** after sign-in it watches the admin's own `users/{uid}` live, so losing the admin role or `active` signs the admin out at once.
- **`src/lib/data.ts`:**
  - `useLive` runs `onSnapshot` lists (in demo mode, a store selector).
  - Writes are shape-checked before they're sent. `setRentalStatus` and `saveRental` run in transactions and stamp or clear `returnedAt`.
  - `saveVehicle` re-keys the vehicle's rentals and open reports when the plate changes. `backfillPlateKeys` behind the Vehicles page's maintenance button adds `plateKey` / `plateDigits` to old vehicle docs.
- **Agent creation without a Cloud Function:** `getSecondaryAuth()` in `src/lib/firebase.ts` sets up a second Firebase app with in-memory persistence.
  - `createAgent` creates the Auth user there, so the admin's session stays untouched, then writes the profile as the admin.
  - If the profile write fails, the Auth user is deleted again. If that delete fails too, it throws `ProfileWriteError` for a retry through `writeAgentProfile`.
  - Password resets go through `sendPasswordResetEmail`.
- **`src/lib/demo.ts`:** turned on by `VITE_DEMO=1`, or by `?demo=1` in the dev server only (kept in sessionStorage; `?demo=0` turns it off). Writes change in-memory data and no e-mails are sent.
- **Other `src/lib` files:** `dates.ts` (date-input conversion at local midnight) and `errors.ts` (Firebase codes to French).


## UI

- **`src/style/ybz-tokens.css`** is an unchanged copy of the design system's `dist/css/tokens.css` (1.0.0, byte-identical). Dark is at `:root`, light under `:root.light`. Never edit it; replace it with a newer copy instead.
- **`src/style/mt-tokens.css`** is the Mattrak extension: `--mt-tone-*` status pills, the select chevron, content width and login sizes. Its tone values differ from the mobile ones.
- **Theme:**
  - `src/theme/theme.ts` stores `localStorage.theme` as `dark` | `light` | `system` (and accepts `auto`). Dark is the default.
  - The inline script in `index.html` applies the same rule before first paint, so keep the two in sync.
  - The CSP in `vercel.json` allows that script by hash. Recompute the hash after editing the script:

    ```bash
    node -e 'const h=require("fs").readFileSync("index.html","utf8");const m=/<script>([\s\S]*?)<\/script>/.exec(h);console.log("sha256-"+require("crypto").createHash("sha256").update(m[1]).digest("base64"))'
    ```

    Then replace the `sha256-…` in `script-src`.
- **Navigation (`src/components/Layout.tsx`):** one `PAGES` registry drives the sidebar, the phone tab bar and the More sheet.
  - The tab bar appears below 768px and holds the first four pages. Agents and Scans go in the More sheet.
  - The open-reports count shows on Signalements.

### React Bits: two exceptions

These are the only React Bits components, and they're the documented exceptions to the YBZ motion rules. Both live in `src/components/reactbits/`:

- `Radar/` and `CountUp/` each hold a wrapper, which is ours and contains all the adaptation, and a `vendor/` file that is upstream with only mechanical edits.
- `LoadGuard.tsx` catches a failed chunk load. `support.ts` provides reduced motion, page visibility and a WebGL2 probe.
- The animated parts are lazy-loaded chunks that are never requested under reduced motion.

- **Radar** (`RadarBackground`, behind the login): a monochrome sweep in `--c-text-4`, with no glow or grain and no pointer interaction. It pauses while the tab is hidden and is `aria-hidden`. A static SVG of the rings is the fallback under reduced motion, without WebGL2, while the chunk loads, or if it fails.
- **CountUp** (`CountUpNumber`, the Overview counts): "roll" mode in `currentColor`. It shows a dash while loading. The plain `fr-FR` number is the fallback under reduced motion, while the chunk loads, or if it fails. It uses the `motion` package.
- **Licence:** MIT + Commons Clause, © David Haz. Keep the header in each vendored file, and never redistribute the components on their own.


## Deploying

- Vercel project `ybz-matrack`, root `.`, framework Vite, the six `VITE_FIREBASE_*` env vars. `vercel deploy --prod`.
- `ybz-matrack.vercel.app` must be in Firebase **Authentication > Settings > Authorized domains**.
- The pre-paint theme script in `index.html` defaults to system on `/` and dark under `/admin`; recompute its CSP hash after any edit.
- First admin: created by hand in the console, see `docs/SETUP.md` §1.
