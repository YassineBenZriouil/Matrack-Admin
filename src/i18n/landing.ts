// Every string of the landing page, in English (the default) and French. `fr` is typed as
// `typeof en`, so a key missing from either fails typecheck. Lists are keyed objects, not
// arrays, for the same reason; their order, icons, plates and links stay in
// src/landing/content.ts and src/landing/media.ts.
//
// The page rules (src/landing/content.ts) apply to both languages: no repository link, no store
// badge, download links from src/landing/downloads.ts only, and never a claim that Mattrak works
// out lateness.
// French spacing: a no-break space (\u00a0) before a colon, a narrow one (\u202f) before ? ! ;
import { STATUS_LABELS, type BadgeStatus } from '../landing/model';
import { getLang, type Lang, setLang, useLang } from './core';

type Text = { title: string; body: string };
type ShotText = { title: string; caption: string; alt: string };

const enStatus: Record<BadgeStatus, string> = {
  Active: 'Active',
  Due: 'Due',
  Overdue: 'Overdue',
  Returned: 'Returned',
  Available: 'Available',
  Unknown: 'Unknown',
  Reported: 'Reported',
};

const en = {
  meta: {
    title: 'Mattrak · Every plate, its status',
  },
  status: enStatus,
  skip: 'Skip to content',
  header: {
    brandHome: 'Mattrak, back to the top of the page',
    sections: 'Sections',
    nav: {
      how: 'How it works',
      download: 'Get the app',
      statuses: 'Statuses',
      reading: 'Reading',
      admin: 'Admin',
      access: 'Access',
    },
  },
  theme: { label: 'Theme', dark: 'Dark', light: 'Light', system: 'Auto' },
  language: { label: 'Language', en: 'English', fr: 'Français' },
  adminCta: 'Open the dashboard',
  adminOnly: 'For company administrators only.',
  hero: {
    label: 'Plate checks · Car\u00a0rental',
    tagline: { first: 'Every plate,', last: 'its status.' },
    lede:
      'Mattrak is the field agents’ app of a car-rental company. They scan a plate with the phone, or type it, and see the car, its rental and a one-word status, set by the administrator.',
    meta: {
      platforms: 'iOS and Android',
      provided: 'Provided by the company to its agents',
      version: (v: string) => `Version ${v}`,
    },
    how: 'See how it works',
    download: 'Get the app',
    sampleTitle: 'Scan result',
    sampleRows: {
      vehicle: { term: 'Vehicle', value: 'Renault Clio · Grey · 2021' },
      due: { term: 'Due back', value: '3 days ago' },
    },
    sampleReport: 'A report is already open for this vehicle.',
    sampleNote: 'Example, with made-up data.',
  },
  how: {
    label: 'How it works',
    title: 'In the field, the phone is enough.',
    lede: 'An agent comes across a car from the fleet. They scan the plate, read the status and, if the car should already be back, report it.',
    steps: {
      scan: {
        title: 'Scan or type',
        body: 'The agent takes a photo of the plate with the phone, or types it in Latin or Arabic letters. The reading happens on the device.',
      },
      status: {
        title: 'See the status',
        body: 'The car, its current rental and a one-word status: the one the administrator set.',
      },
      report: {
        title: 'Report',
        body: 'If a car should already be back, the agent reports it with a note and their location, if the phone allows it. The administrator sees it right away.',
      },
      history: {
        title: 'Look back',
        body: 'Each agent keeps a history of their scans, filtered by status.',
      },
    } satisfies Record<string, Text>,
  },
  screens: {
    label: 'The app',
    title: 'The agent’s screens.',
    lede: 'The app is dark, light or automatic, as set in its settings, and the camera always stays dark. The captures follow this page’s theme.',
    sampleData: 'The captures show made-up data.',
    pending: 'Capture coming soon',
  },
  shots: {
    'app-login': {
      title: 'Log in',
      caption: 'Email and password provided by the company. No sign-up.',
      alt: 'The Mattrak log-in screen: email, password and the Log in button.',
    },
    'app-home': {
      title: 'Home',
      caption: 'Scan a plate or type it, and today’s scans.',
      alt: 'The Mattrak home screen: Scan a plate, Manual entry, the number of scans and late cars today, and the recent scans.',
    },
    'app-scan': {
      title: 'Scanner',
      caption: 'The plate read fills the field; the other readings stay on offer.',
      alt: 'The Mattrak scanner: the detected plate, ready to check, and the other readings offered below.',
    },
    'app-car': {
      title: 'Vehicle card',
      caption: 'The car, its rental and its one-word status.',
      alt: 'A vehicle card: the plate, its status, the brand, model and colour, then the current rental.',
    },
    'app-report': {
      title: 'Report',
      caption: 'A note and the location, if the phone allows it.',
      alt: 'Reporting a vehicle: an optional note, the attached location and the Send report button.',
    },
    'app-history': {
      title: 'History',
      caption: 'The agent’s scans, filtered by status.',
      alt: 'The agent’s scan history, with the filters All, Overdue, Due, Active, Unknown and Others.',
    },
    'admin-overview': {
      title: 'Admin dashboard',
      caption: 'The overview: past due dates and the latest reports.',
      alt: 'The overview of the Mattrak admin dashboard: the counts, past due dates and the latest reports, with the navigation on the left.',
    },
  } satisfies Record<string, ShotText>,
  download: {
    label: 'Get the app',
    title: 'Install it on your phone.',
    lede: 'Mattrak isn’t on the stores: download it here, then sign in with the email and password your administrator created. There’s no sign-up.',
    yourPhone: 'Your phone',
    notYet: 'Not available yet.',
    size: (mb: string) => `${mb}\u00a0MB`,
    updated: (date: string) => `Updated ${date}`,
    qrNote: 'Or scan it with your phone.',
    qrLabel: (file: string) => `QR code of the ${file} download link`,
    android: {
      title: 'Android',
      button: 'Download for Android (APK)',
      steps: {
        open: {
          title: 'Open this page on the phone',
          body: 'Tap Download for Android. The APK file downloads to the phone.',
        },
        allow: {
          title: 'Allow the install',
          body: 'If Android asks, allow your browser to install unknown apps, then go back.',
        },
        install: {
          title: 'Install',
          body: 'Open the downloaded file and tap Install. If Play Protect warns you, choose to install anyway.',
        },
      } satisfies Record<string, Text>,
    },
    ios: {
      title: 'iPhone',
      button: 'Download for iPhone (IPA)',
      steps: {
        // The two tool names are links (content.ts SIDELOAD_TOOLS), placed between these parts.
        sideload: {
          title: 'Load it from a computer',
          body: {
            before: 'On a Mac or PC, install ',
            or: ' or ',
            after: ' and sign in with your own Apple ID, then load the IPA with it.',
          },
        },
        devMode: {
          title: 'Turn on Developer Mode',
          body: 'On iOS 16 or later: Settings → Privacy & Security → Developer Mode, then restart. If iOS asks, trust your Apple ID in Settings → General → VPN & Device Management.',
        },
        refresh: {
          title: 'Refresh it every 7\u00a0days',
          body: 'With a free Apple ID, the app stops opening after 7\u00a0days: refresh it in AltStore, or load it again with Sideloadly.',
        },
      },
    },
  },
  statuses: {
    label: 'Statuses',
    title: 'One word, set by hand.',
    lede: 'The administrator chooses the status of each rental, and an agent can never change it. Mattrak doesn’t work it out from the dates: the admin dashboard only highlights rentals whose return date has passed.',
    groups: {
      admin: 'Set by the administrator',
      app: 'Worked out by the app',
      extra: 'On top of the status',
    },
    bodies: {
      Active: 'Rented, within its dates.',
      Due: 'The return is due now.',
      Overdue: 'Late: the car must be returned.',
      Returned: 'Back with the company.',
      Available: 'Known car, never rented.',
      Unknown: 'Plate not in the database.',
      Reported: 'While a report stays open.',
    } satisfies Record<BadgeStatus, string>,
  },
  reading: {
    label: 'Plate reading',
    title: 'Read on the phone, then erased.',
    lede: 'The plate is read on the device, with no online service. The photo is deleted right after: Mattrak only keeps the text.',
    sameKeyTitle: 'One plate, one key',
    sameKeyAria: 'Three ways of typing the same plate',
    sameKeyVehicle: 'Dacia Logan · White',
    sameKeyBody:
      'Dashes, spaces, Arabic or Latin letter: Mattrak compares a normalised key, so all three entries find the same car.',
    digitsTitle: 'Search by digits',
    readingLabel: 'Reading',
    matchesTitle: 'Several vehicles match the digits',
    matchVehicles: { logan: 'Dacia Logan · White', picanto: 'Kia Picanto · Red' },
    digitsBody:
      'The reading missed the letter. No plate matches exactly, so Mattrak offers the cars with the same digits, and the agent picks the right one.',
    points: {
      iphone: {
        title: 'On iPhone',
        body: 'Apple Vision reads the plate in two passes, Latin then Arabic, and puts the Arabic letter of Moroccan plates in the right place.',
      },
      android: {
        title: 'On Android',
        body: 'ML Kit reads the plate on the phone, but not the Arabic letter. The search by digits takes over.',
      },
      several: {
        title: 'Several readings',
        body: 'The best reading fills the field and the others stay on offer. The agent checks, corrects if needed, then searches.',
      },
      scripts: {
        title: 'Four scripts',
        body: 'Latin, Japanese, Chinese or Korean, to choose from. On iPhone, Latin also reads Arabic.',
      },
      manual: {
        title: 'Manual entry',
        body: 'Without a photo, the agent types the plate in Latin or Arabic letters.',
      },
      noPhoto: {
        title: 'No photo kept',
        body: 'The photo is deleted as soon as it’s read. Only the plate’s text is saved.',
      },
    } satisfies Record<string, Text>,
  },
  admin: {
    label: 'Admin',
    title: 'Everything is handled from the browser.',
    lede: 'The admin dashboard manages agents, vehicles, rentals and their statuses, reports and scans. The lists update live.',
    pages: {
      overview: {
        title: 'Overview',
        body: 'Rentals whose return date has passed and the latest reports, highlighted.',
      },
      rentals: {
        title: 'Rentals',
        body: 'The client, the dates and the status of each rental. The status is changed by hand.',
      },
      vehicles: {
        title: 'Vehicles',
        body: 'Plate, brand, model, colour, year and notes. Changing a plate updates its rentals and its open reports.',
      },
      reports: {
        title: 'Reports',
        body: 'Each report with its note and the agent’s location, when attached. The administrator marks it as handled.',
      },
      agents: {
        title: 'Agents',
        body: 'Create an account, disable it, or send an email to change the password.',
      },
      scans: {
        title: 'Scans',
        body: 'Every agent scan, with the status shown at the time of the scan.',
      },
    } satisfies Record<string, Text>,
  },
  security: {
    label: 'Security and data',
    title: 'Only text, strict rules.',
    lede: 'Every piece of data is text, a number or a date. No image is stored, anywhere.',
    points: {
      noSignup: {
        title: 'No sign-up',
        body: 'Only the administrator creates accounts. A disabled account no longer has access to the data.',
      },
      rules: {
        title: 'Rules on every access',
        body: 'Firestore security rules check every read and every write. An agent can never change a status.',
      },
      ownScans: {
        title: 'Each to their own scans',
        body: 'An agent only sees their own scans. The administrator sees them all.',
      },
      location: {
        title: 'Location, if allowed',
        body: 'It’s attached to a report only if the phone allows it. Otherwise, the report goes without it.',
      },
    } satisfies Record<string, Text>,
    facts: {
      app: { term: 'App', value: 'iOS and Android' },
      admin: { term: 'Admin', value: 'Web browser' },
      reading: { term: 'Plate reading', value: 'On the phone' },
      photos: { term: 'Photos stored', value: 'None' },
      data: { term: 'Data', value: 'Firebase, free plan' },
    } satisfies Record<string, { term: string; value: string }>,
    versionTerm: 'Version',
    factsNote:
      'Firebase Authentication and Cloud Firestore, on the free Spark plan: no server functions and no file storage.',
  },
  access: {
    label: 'Access',
    title: 'Provided by the company to its agents.',
    lede: 'Mattrak isn’t on the stores. Agents download the app from this page, and the administrator creates each account.',
    forAgents: 'For agents',
    forAdmin: 'For the administrator',
    adminCard: 'Agents, vehicles, rentals and reports are all managed from the browser.',
    steps: {
      receiveApp: {
        title: 'Get the app',
        body: 'Download it from this page, for iPhone or Android.',
      },
      receiveLogin: {
        title: 'Get your login',
        body: 'The administrator creates the account. There’s no sign-up.',
      },
      logIn: {
        title: 'Log in',
        body: 'Email and password. If you forget it, the administrator sends an email to choose a new one.',
      },
    } satisfies Record<string, Text>,
    contactQuestion: 'Want Mattrak for your company?',
    contactLink: 'Contact me',
  },
  footer: {
    tagline: (v: string) => `Mattrak ${v} · Plate checks for car rental`,
    designedBy: 'Designed by',
  },
};

export type LandingDict = typeof en;

const fr: LandingDict = {
  meta: {
    title: 'Mattrak · Chaque plaque, son statut',
  },
  status: { ...STATUS_LABELS },
  skip: 'Aller au contenu',
  header: {
    brandHome: 'Mattrak, retour en haut de la page',
    sections: 'Sections',
    nav: {
      how: 'Fonctionnement',
      download: 'Télécharger',
      statuses: 'Statuts',
      reading: 'Lecture',
      admin: 'Administration',
      access: 'Accès',
    },
  },
  theme: { label: 'Thème', dark: 'Sombre', light: 'Clair', system: 'Auto' },
  language: { label: 'Langue', en: 'English', fr: 'Français' },
  adminCta: 'Ouvrir l’espace administrateur',
  adminOnly: 'Réservé aux administrateurs de l’entreprise.',
  hero: {
    // No-break spaces keep "location de voitures" on one line when the label wraps on phones.
    label: 'Contrôle des plaques · Location\u00a0de\u00a0voitures',
    tagline: { first: 'Chaque plaque,', last: 'son statut.' },
    lede:
      'Mattrak est l’application des agents de terrain d’une société de location de voitures. Ils scannent une plaque avec le téléphone, ou la saisissent, et voient aussitôt la voiture, sa location et un statut en un mot, fixé par l’administrateur.',
    meta: {
      platforms: 'iOS et Android',
      provided: 'Fournie par l’entreprise à ses agents',
      version: (v) => `Version ${v}`,
    },
    how: 'Voir comment ça marche',
    download: 'Télécharger l’app',
    sampleTitle: 'Résultat du scan',
    sampleRows: {
      vehicle: { term: 'Véhicule', value: 'Renault Clio · Gris · 2021' },
      due: { term: 'Retour prévu', value: 'il y a 3 jours' },
    },
    sampleReport: 'Un signalement est déjà ouvert pour ce véhicule.',
    sampleNote: 'Exemple, avec des données fictives.',
  },
  how: {
    label: 'Fonctionnement',
    title: 'Sur le terrain, le téléphone suffit.',
    lede: 'Un agent croise une voiture de la flotte. Il scanne la plaque, lit le statut et, si la voiture devrait être rendue, la signale.',
    steps: {
      scan: {
        title: 'Scanner ou saisir',
        body: 'L’agent photographie la plaque avec le téléphone, ou la tape en lettres latines ou arabes. La lecture se fait sur l’appareil.',
      },
      status: {
        title: 'Voir le statut',
        body: 'La voiture, sa location en cours et un statut en un mot\u00a0: celui que l’administrateur a fixé.',
      },
      report: {
        title: 'Signaler',
        body: 'Si une voiture devrait déjà être rendue, l’agent la signale avec une note et sa position, si le téléphone l’autorise. L’administrateur le voit aussitôt.',
      },
      history: {
        title: 'Retrouver',
        body: 'Chaque agent garde l’historique de ses scans, filtré par statut.',
      },
    },
  },
  screens: {
    label: 'L’application',
    title: 'Les écrans de l’agent.',
    lede: 'L’app est sombre, claire ou automatique selon son réglage, et la caméra reste toujours sombre. Les captures suivent le thème de cette page.',
    sampleData: 'Les captures montrent des données fictives.',
    pending: 'Capture à venir',
  },
  shots: {
    'app-login': {
      title: 'Connexion',
      caption: 'Email et mot de passe fournis par l’entreprise. Pas d’inscription.',
      alt: 'L’écran de connexion de Mattrak : email, mot de passe et le bouton Se connecter.',
    },
    'app-home': {
      title: 'Accueil',
      caption: 'Scanner une plaque ou la saisir, et les scans du jour.',
      alt: 'L’accueil de Mattrak : Scanner une plaque, Saisie manuelle, le nombre de scans et de retards du jour, et les scans récents.',
    },
    'app-scan': {
      title: 'Scanner',
      caption: 'La plaque lue remplit le champ, les autres lectures restent proposées.',
      alt: 'Le scanner de Mattrak : la plaque détectée, prête à être vérifiée, et les autres lectures proposées en dessous.',
    },
    'app-car': {
      title: 'Fiche véhicule',
      caption: 'La voiture, sa location et son statut en un mot.',
      alt: 'La fiche d’un véhicule : la plaque, son statut, la marque, le modèle et la couleur, puis la location en cours.',
    },
    'app-report': {
      title: 'Signalement',
      caption: 'Une note et la position, si le téléphone l’autorise.',
      alt: 'Le signalement d’un véhicule : une note facultative, la position jointe et le bouton Envoyer le signalement.',
    },
    'app-history': {
      title: 'Historique',
      caption: 'Les scans de l’agent, filtrés par statut.',
      alt: 'L’historique des scans de l’agent, avec les filtres Tous, Retard, Échéance, Actif, Inconnu et Autres.',
    },
    'admin-overview': {
      title: 'Espace administrateur',
      caption: 'L’aperçu : les échéances dépassées et les derniers signalements.',
      alt: 'L’aperçu de l’espace administrateur de Mattrak : les compteurs, les échéances dépassées et les derniers signalements, avec la navigation à gauche.',
    },
  },
  download: {
    label: 'Télécharger l’app',
    title: 'Installez-la sur votre téléphone.',
    lede: 'Mattrak n’est pas sur les stores\u00a0: téléchargez-la ici, puis connectez-vous avec l’email et le mot de passe créés par votre administrateur. Il n’y a pas d’inscription.',
    yourPhone: 'Votre téléphone',
    notYet: 'Pas encore disponible.',
    size: (mb) => `${mb}\u00a0Mo`,
    updated: (date) => `Mise à jour le ${date}`,
    qrNote: 'Ou scannez-le avec votre téléphone.',
    qrLabel: (file) => `Code QR du lien de téléchargement de ${file}`,
    android: {
      title: 'Android',
      button: 'Télécharger pour Android (APK)',
      steps: {
        open: {
          title: 'Ouvrir cette page sur le téléphone',
          body: 'Touchez Télécharger pour Android. Le fichier APK se télécharge sur le téléphone.',
        },
        allow: {
          title: 'Autoriser l’installation',
          body: 'Si Android le demande, autorisez votre navigateur à installer des applis inconnues, puis revenez.',
        },
        install: {
          title: 'Installer',
          body: 'Ouvrez le fichier téléchargé et touchez Installer. Si Play Protect vous avertit, choisissez d’installer quand même.',
        },
      },
    },
    ios: {
      title: 'iPhone',
      button: 'Télécharger pour iPhone (IPA)',
      steps: {
        sideload: {
          title: 'L’installer depuis un ordinateur',
          body: {
            before: 'Sur un Mac ou un PC, installez ',
            or: ' ou ',
            after: ' et connectez-vous avec votre propre identifiant Apple, puis chargez l’IPA avec cet outil.',
          },
        },
        devMode: {
          title: 'Activer le mode développeur',
          body: 'Sur iOS 16 ou plus récent\u00a0: Réglages → Confidentialité et sécurité → Mode développeur, puis redémarrez. Si iOS le demande, faites confiance à votre identifiant Apple dans Réglages → Général → VPN et gestion de l’appareil.',
        },
        refresh: {
          title: 'L’actualiser tous les 7\u00a0jours',
          body: 'Avec un identifiant Apple gratuit, l’app ne s’ouvre plus après 7\u00a0jours\u00a0: actualisez-la dans AltStore, ou chargez-la à nouveau avec Sideloadly.',
        },
      },
    },
  },
  statuses: {
    label: 'Statuts',
    title: 'Un mot, fixé à la main.',
    lede: 'L’administrateur choisit le statut de chaque location, et un agent ne peut jamais le changer. Mattrak ne le déduit pas des dates\u00a0: l’espace administrateur met seulement en évidence les locations dont la date de retour est passée.',
    groups: {
      admin: 'Fixés par l’administrateur',
      app: 'Déduits par l’app',
      extra: 'En plus du statut',
    },
    bodies: {
      Active: 'Loué, dans ses dates.',
      Due: 'Le retour est prévu maintenant.',
      Overdue: 'En retard\u00a0: la voiture doit être rendue.',
      Returned: 'Revenu à l’entreprise.',
      Available: 'Voiture connue, jamais louée.',
      Unknown: 'Plaque absente de la base.',
      Reported: 'Tant qu’un signalement reste ouvert.',
    },
  },
  reading: {
    label: 'Lecture des plaques',
    title: 'Lue sur le téléphone, puis effacée.',
    lede: 'La plaque est lue sur l’appareil, sans service en ligne. La photo est supprimée juste après\u00a0: Mattrak ne garde que le texte.',
    sameKeyTitle: 'Une plaque, une clé',
    sameKeyAria: 'Trois saisies de la même plaque',
    sameKeyVehicle: 'Dacia Logan · Blanc',
    sameKeyBody:
      'Tirets, espaces, lettre arabe ou latine\u00a0: Mattrak compare une clé normalisée, donc les trois saisies trouvent la même voiture.',
    digitsTitle: 'Recherche par chiffres',
    readingLabel: 'Lecture',
    matchesTitle: 'Plusieurs véhicules correspondent aux chiffres',
    matchVehicles: { logan: 'Dacia Logan · Blanc', picanto: 'Kia Picanto · Rouge' },
    digitsBody:
      'La lecture a manqué la lettre. Aucune plaque ne correspond exactement, alors Mattrak propose les voitures qui ont les mêmes chiffres, et l’agent choisit la bonne.',
    points: {
      iphone: {
        title: 'Sur iPhone',
        body: 'Apple Vision lit la plaque en deux passes, latin puis arabe, et place la lettre arabe des plaques marocaines au bon endroit.',
      },
      android: {
        title: 'Sur Android',
        body: 'ML Kit lit la plaque sur le téléphone, mais pas la lettre arabe. La recherche par chiffres prend le relais.',
      },
      several: {
        title: 'Plusieurs lectures',
        body: 'La meilleure lecture remplit le champ et les autres restent proposées. L’agent vérifie, corrige au besoin, puis cherche.',
      },
      scripts: {
        title: 'Quatre écritures',
        body: 'Latin, japonais, chinois ou coréen, au choix. Sur iPhone, le latin lit aussi l’arabe.',
      },
      manual: {
        title: 'Saisie manuelle',
        body: 'Sans photo, l’agent tape la plaque en lettres latines ou arabes.',
      },
      noPhoto: {
        title: 'Aucune photo gardée',
        body: 'La photo est supprimée dès qu’elle est lue. Seul le texte de la plaque est enregistré.',
      },
    },
  },
  admin: {
    label: 'Administration',
    title: 'Tout se règle depuis le navigateur.',
    lede: 'L’espace administrateur gère les agents, les véhicules, les locations et leurs statuts, les signalements et les scans. Les listes se mettent à jour en direct.',
    pages: {
      overview: {
        title: 'Aperçu',
        body: 'Les locations dont la date de retour est passée et les derniers signalements, mis en évidence.',
      },
      rentals: {
        title: 'Locations',
        body: 'Le client, les dates et le statut de chaque location. Le statut se change à la main.',
      },
      vehicles: {
        title: 'Véhicules',
        body: 'Plaque, marque, modèle, couleur, année et notes. Changer une plaque met à jour ses locations et ses signalements ouverts.',
      },
      reports: {
        title: 'Signalements',
        body: 'Chaque signalement avec sa note et la position de l’agent, quand elle est jointe. L’administrateur le marque comme résolu.',
      },
      agents: {
        title: 'Agents',
        body: 'Créer un compte, le désactiver, ou envoyer un email pour changer le mot de passe.',
      },
      scans: {
        title: 'Scans',
        body: 'Tous les scans des agents, avec le statut affiché au moment du scan.',
      },
    },
  },
  security: {
    label: 'Sécurité et données',
    title: 'Rien que du texte, des règles strictes.',
    lede: 'Chaque donnée est un texte, un nombre ou une date. Aucune image n’est stockée, nulle part.',
    points: {
      noSignup: {
        title: 'Pas d’inscription',
        body: 'Seul l’administrateur crée les comptes. Un compte désactivé n’a plus accès aux données.',
      },
      rules: {
        title: 'Des règles à chaque accès',
        body: 'Les règles de sécurité de Firestore contrôlent chaque lecture et chaque écriture. Un agent ne peut jamais changer un statut.',
      },
      ownScans: {
        title: 'Chacun ses scans',
        body: 'Un agent ne voit que ses propres scans. L’administrateur les voit tous.',
      },
      location: {
        title: 'La position, si elle est autorisée',
        body: 'Elle n’est jointe à un signalement que si le téléphone l’autorise. Sinon, le signalement part sans.',
      },
    },
    facts: {
      app: { term: 'Application', value: 'iOS et Android' },
      admin: { term: 'Administration', value: 'Navigateur web' },
      reading: { term: 'Lecture des plaques', value: 'Sur le téléphone' },
      photos: { term: 'Photos stockées', value: 'Aucune' },
      data: { term: 'Données', value: 'Firebase, offre gratuite' },
    },
    versionTerm: 'Version',
    factsNote:
      'Firebase Authentication et Cloud Firestore, sur l’offre gratuite Spark\u00a0: sans fonctions serveur ni stockage de fichiers.',
  },
  access: {
    label: 'Accès',
    title: 'Fournie par l’entreprise à ses agents.',
    lede: 'Mattrak n’est pas sur les stores. Les agents téléchargent l’application sur cette page, et l’administrateur crée chaque compte.',
    forAgents: 'Pour les agents',
    forAdmin: 'Pour l’administrateur',
    adminCard: 'Les agents, les véhicules, les locations et les signalements se gèrent depuis le navigateur.',
    steps: {
      receiveApp: {
        title: 'Recevoir l’application',
        body: 'Téléchargez-la sur cette page, pour iPhone ou Android.',
      },
      receiveLogin: {
        title: 'Recevoir ses identifiants',
        body: 'L’administrateur crée le compte. Il n’y a pas d’inscription.',
      },
      logIn: {
        title: 'Se connecter',
        body: 'Email et mot de passe. En cas d’oubli, l’administrateur envoie un email pour en choisir un nouveau.',
      },
    },
    contactQuestion: 'Vous souhaitez Mattrak pour votre entreprise\u202f?',
    contactLink: 'Contactez-moi',
  },
  footer: {
    tagline: (v) => `Mattrak ${v} · Contrôle des plaques pour la location de voitures`,
    designedBy: 'Conçu par',
  },
};

const TABLES: Record<Lang, LandingDict> = { en, fr };

/** The landing strings in the current language, for code outside React. */
export function tr(): LandingDict {
  return TABLES[getLang()];
}

/** The landing strings in the current language; the component re-renders when it changes. */
export function useI18n(): { t: LandingDict; lang: Lang; setLang: (l: Lang) => void } {
  const lang = useLang();
  return { t: TABLES[lang], lang, setLang };
}
