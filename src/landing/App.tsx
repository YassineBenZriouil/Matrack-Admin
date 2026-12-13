import type { ReactNode } from 'react';
import BrandMark from './components/BrandMark';
import Icon from './components/Icon';
import Plate from './components/Plate';
import { DesktopShot, PhoneShot } from './components/Shot';
import StatusPill from './components/StatusPill';
import ThemeSwitch from './components/ThemeSwitch';
import { ThemeContext, useThemeState } from './theme';
import { ADMIN_SHOT, ANY_READY, PHONE_SHOTS } from './media';
import {
  ACCESS_LEDE,
  ACCESS_STEPS,
  ADMIN_CTA,
  ADMIN_LEDE,
  ADMIN_ONLY_NOTE,
  ADMIN_PAGES,
  ADMIN_URL,
  APP_VERSION,
  AUTHOR_URL,
  FACTS,
  FACTS_NOTE,
  HERO_LABEL,
  HERO_LEDE,
  HERO_META,
  HERO_SAMPLE,
  READING_LEDE,
  READING_POINTS,
  SAME_DIGITS,
  SAME_KEY,
  SAMPLE_DATA_NOTE,
  SAMPLE_NOTE,
  SCREENS_LEDE,
  SECURITY_LEDE,
  SECURITY_POINTS,
  STATUS_GROUPS,
  STATUS_LEDE,
  STEPS,
  TAGLINE,
  type Item,
} from './content';

const NAV = [
  { href: '#fonctionnement', label: 'Fonctionnement' },
  { href: '#statuts', label: 'Statuts' },
  { href: '#lecture', label: 'Lecture' },
  { href: '#administration', label: 'Administration' },
  { href: '#acces', label: 'Accès' },
];

function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label="Mattrak, retour en haut de la page">
          <BrandMark size={24} />
          <span>Mattrak</span>
        </a>
        <nav className="site-nav" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <ThemeSwitch />
      </div>
    </header>
  );
}

// The page's one action: the admin panel. Agents get the app from the company, so there is no
// download anywhere.
function AdminButton() {
  return (
    <a className="btn btn-primary" href={ADMIN_URL}>
      {ADMIN_CTA}
      <Icon name="arrowUpRight" size={16} />
    </a>
  );
}

function SectionHead({ id, label, title, children }: { id: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className="section-head">
      <p className="label">{label}</p>
      <h2 id={id}>{title}</h2>
      {children ? <p className="section-lede">{children}</p> : null}
    </div>
  );
}

// What the agent sees after a scan, drawn with the page's own plate and pills (sample data).
function ResultCard() {
  return (
    <figure className="card result">
      <p className="label">Résultat du scan</p>
      <div className="result-head">
        <Plate plate={HERO_SAMPLE.plate} size="lg" />
        <div className="pills">
          {HERO_SAMPLE.statuses.map((s) => (
            <StatusPill key={s} status={s} size="lg" />
          ))}
        </div>
      </div>
      <dl className="rows">
        {HERO_SAMPLE.rows.map((r) => (
          <div key={r.term}>
            <dt>{r.term}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="result-note">
        <Icon name="flag" size={16} />
        <span>{HERO_SAMPLE.note}</span>
      </p>
      <figcaption>{SAMPLE_NOTE}</figcaption>
    </figure>
  );
}

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <BrandMark size={64} className="hero-mark" />
          <p className="label">{HERO_LABEL}</p>
          <h1 id="hero-title">
            {TAGLINE.map((line, i) => (
              <span key={line} className={i === TAGLINE.length - 1 ? 'h1-line h1-tail' : 'h1-line'}>
                {line}{' '}
              </span>
            ))}
          </h1>
          <p className="lede">{HERO_LEDE}</p>
          <div className="actions">
            <AdminButton />
            <a className="btn btn-ghost" href="#fonctionnement">
              <Icon name="arrowDown" size={16} />
              Voir comment ça marche
            </a>
          </div>
          <p className="meta">{HERO_META.join(' · ')}</p>
        </div>
        <ResultCard />
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="block" id="fonctionnement" aria-labelledby="how-title">
      <div className="wrap">
        <SectionHead id="how-title" label="Fonctionnement" title="Sur le terrain, le téléphone suffit.">
          Un agent croise une voiture de la flotte. Il scanne la plaque, lit le statut et, si la voiture devrait être
          rendue, la signale.
        </SectionHead>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card step">
              <div className="step-top">
                <span className="card-icon">
                  <Icon name={s.icon} />
                </span>
                <span className="num" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Screens() {
  return (
    <section className="block" id="ecrans" aria-labelledby="screens-title">
      <div className="wrap">
        <SectionHead id="screens-title" label="L’application" title="Les écrans de l’agent.">
          {SCREENS_LEDE}
        </SectionHead>
        <div className="phones">
          {PHONE_SHOTS.map((s) => (
            <PhoneShot key={s.id} shot={s} />
          ))}
        </div>
        {ANY_READY ? <p className="sample-note">{SAMPLE_DATA_NOTE}</p> : null}
      </div>
    </section>
  );
}

function Statuses() {
  return (
    <section className="block" id="statuts" aria-labelledby="statuses-title">
      <div className="wrap split">
        <SectionHead id="statuses-title" label="Statuts" title="Un mot, fixé à la main.">
          {STATUS_LEDE}
        </SectionHead>
        <div className="card statuses">
          {STATUS_GROUPS.map((g) => (
            <div key={g.title} className="status-group">
              <h3 className="caption-title">{g.title}</h3>
              <dl>
                {g.items.map((it) => (
                  <div key={it.status} className="status-row">
                    <dt>
                      <StatusPill status={it.status} />
                    </dt>
                    <dd>{it.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Points({ items }: { items: Item[] }) {
  return (
    <ul className="points">
      {items.map((p) => (
        <li key={p.title}>
          <span className="card-icon">
            <Icon name={p.icon} />
          </span>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </li>
      ))}
    </ul>
  );
}

function Reading() {
  return (
    <section className="block" id="lecture" aria-labelledby="reading-title">
      <div className="wrap">
        <SectionHead id="reading-title" label="Lecture des plaques" title="Lue sur le téléphone, puis effacée.">
          {READING_LEDE}
        </SectionHead>
        <div className="split demos">
          <div className="card demo">
            <h3>Une plaque, une clé</h3>
            <div className="key-demo">
              <ul className="plates" aria-label="Trois saisies de la même plaque">
                {SAME_KEY.plates.map((p) => (
                  <li key={p}>
                    <Plate plate={p} />
                  </li>
                ))}
              </ul>
              <p className="key-result">
                <Icon name="arrowRight" size={16} />
                <span>{SAME_KEY.vehicle}</span>
              </p>
            </div>
            <p className="demo-body">{SAME_KEY.body}</p>
          </div>
          <div className="card demo">
            <h3>Recherche par chiffres</h3>
            <p className="reading-field">
              <span className="caption-title">Lecture</span>
              <code dir="ltr">{SAME_DIGITS.reading}</code>
            </p>
            <p className="matches-title">{SAME_DIGITS.title}</p>
            <ul className="matches">
              {SAME_DIGITS.matches.map((m) => (
                <li key={m.plate}>
                  <Plate plate={m.plate} size="sm" />
                  <span className="match-vehicle">{m.vehicle}</span>
                </li>
              ))}
            </ul>
            <p className="demo-body">{SAME_DIGITS.body}</p>
          </div>
        </div>
        <Points items={READING_POINTS} />
      </div>
    </section>
  );
}

function Admin() {
  return (
    <section className="block" id="administration" aria-labelledby="admin-title">
      <div className="wrap">
        <SectionHead id="admin-title" label="Administration" title="Tout se règle depuis le navigateur.">
          {ADMIN_LEDE}
        </SectionHead>
        <div className="admin-shot">
          <DesktopShot shot={ADMIN_SHOT} />
        </div>
        <Points items={ADMIN_PAGES} />
        <div className="cta-row">
          <AdminButton />
          <p className="meta">{ADMIN_ONLY_NOTE}</p>
        </div>
      </div>
    </section>
  );
}

function Security() {
  return (
    <section className="block" id="securite" aria-labelledby="security-title">
      <div className="wrap split">
        <div>
          <SectionHead id="security-title" label="Sécurité et données" title="Rien que du texte, des règles strictes.">
            {SECURITY_LEDE}
          </SectionHead>
          <div className="card facts">
            <dl>
              {FACTS.map((f) => (
                <div key={f.term}>
                  <dt>{f.term}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="facts-note">{FACTS_NOTE}</p>
          </div>
        </div>
        <ul className="card privacy">
          {SECURITY_POINTS.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Access() {
  return (
    <section className="block" id="acces" aria-labelledby="access-title">
      <div className="wrap">
        <SectionHead id="access-title" label="Accès" title="Fournie par l’entreprise à ses agents.">
          {ACCESS_LEDE}
        </SectionHead>
        <div className="split access-grid">
          <div>
            <h3 className="caption-title">Pour les agents</h3>
            <ol className="access-list">
              {ACCESS_STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className="num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <strong>{s.title}</strong>
                    <p>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="caption-title">Pour l’administrateur</h3>
            <div className="card admin-card">
              <p>Les agents, les véhicules, les locations et les signalements se gèrent depuis le navigateur.</p>
              <AdminButton />
              <p className="meta">{ADMIN_ONLY_NOTE}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p className="footer-brand">
          <BrandMark size={20} />
          <span>Mattrak {APP_VERSION} · Contrôle des plaques pour la location de voitures</span>
        </p>
        <p>
          Conçu par <a href={AUTHOR_URL}>Yassine Ben Zriouil</a>
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const theme = useThemeState();
  return (
    <ThemeContext value={theme}>
      <a className="skip" href="#main">
        Aller au contenu
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <HowItWorks />
        <Screens />
        <Statuses />
        <Reading />
        <Admin />
        <Security />
        <Access />
      </main>
      <Footer />
    </ThemeContext>
  );
}
