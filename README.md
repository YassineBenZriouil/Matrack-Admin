<p align="center">
  <img src="docs/media/icon.png" width="96" alt="Mattrak icon">
</p>

<h1 align="center">Mattrak Admin</h1>

<p align="center">
  The web panel behind Mattrak: agents, vehicles, rentals, statuses and reports, live.
</p>

<p align="center">
  <b><a href="https://matrack.benzriouil.com">Website</a></b> ·
  <a href="https://matrack.benzriouil.com/admin">Open the panel</a> ·
  <a href="https://github.com/YassineBenZriouil/Matrack-Mobile">Mobile app</a> ·
  <a href="#getting-started">Getting started</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/overview-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/media/overview-light.png">
    <img src="docs/media/overview-dark.png" alt="Overview: overdue rentals, open reports, agents and vehicles">
  </picture>
</p>

## Highlights

- **Statuses set by hand.** The admin chooses Active, Due, Overdue or Returned (Actif, Échéance, Retard, Rendu in French) for each rental. Late rentals are highlighted, never changed automatically.
- **Agents without a backend.** Accounts are created from the browser through a second Firebase app, so the admin's own session stays put. No Cloud Function, free Spark plan.
- **Reports from the field** arrive live, with the agent's note and, when shared, their position.
- **Every scan is logged**, per agent, with its result.
- **Dark and light**, in the YBZ Design System, desktop and phone. English by default, with French available from the EN | FR switch.

## Screens

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/vehicules-dark.png"><img src="docs/media/vehicules-light.png" alt="Vehicles: every car with its current status"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/locations-dark.png"><img src="docs/media/locations-light.png" alt="Rentals: each rental and its status"></picture>

| Reports | Agents |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/signalements-dark.png"><img src="docs/media/signalements-light.png" alt="Reports"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/agents-dark.png"><img src="docs/media/agents-light.png" alt="Agents"></picture> |

| Sign-in | On a phone |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/login-dark.png"><img src="docs/media/login-light.png" alt="Log in, with the radar"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-overview-dark.png"><img src="docs/media/mobile-overview-light.png" width="260" alt="The overview on a phone"></picture> |

Screenshots use the panel's demo mode: every name, plate and number is made up.

## Stack

| | |
| --- | --- |
| App | Vite 8, React 19, React Router 8, strict TypeScript |
| Backend | Firebase Authentication and Cloud Firestore, JS SDK 13, Spark plan |
| UI | YBZ Design System; two React Bits components (Radar on the login, CountUp on the overview) |
| Hosting | Vercel, with a strict CSP and security headers |

The Firestore rules, indexes and their tests live in [Matrack-Mobile](https://github.com/YassineBenZriouil/Matrack-Mobile), together with `shared/`, which this repo copies byte for byte.

## Getting started

Use the hosted panel at [matrack.benzriouil.com](https://matrack.benzriouil.com/admin), or get to it from the [website](https://matrack.benzriouil.com). To run it yourself:

```bash
git clone https://github.com/YassineBenZriouil/Matrack-Admin.git
cd Matrack-Admin
npm install
cp .env.example .env          # fill in the six VITE_FIREBASE_* values
npm run dev                   # http://localhost:5174
```

Try it without Firebase: `VITE_DEMO=1 npm run dev` signs in a made-up admin with in-memory data.

Firebase setup, the first admin account and Vercel hosting are in [docs/SETUP.md](docs/SETUP.md).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 5174 |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | ESLint (typescript-eslint, React Hooks) |
| `npm run build` | Typecheck, then build to `dist/` |

## Credits

- [React Bits](https://reactbits.dev) Radar and CountUp by David Haz, MIT + Commons Clause, adapted to monochrome.
- YBZ Design System.

## License

No open-source license has been chosen. All rights reserved. © Yassine Ben Zriouil. You're welcome to read the code; please ask before reusing it.

## Author

**Yassine Ben Zriouil** · [yassine.benzriouil.com](https://yassine.benzriouil.com) · [GitHub](https://github.com/YassineBenZriouil)
