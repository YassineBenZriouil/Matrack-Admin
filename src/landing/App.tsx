import { useEffect, type ReactNode } from 'react';
import { useI18n } from '../i18n/landing';
import BrandMark from './components/BrandMark';
import Icon, { type IconName } from './components/Icon';
import Plate from './components/Plate';
import { DesktopShot, PhoneShot } from './components/Shot';
import LanguageSwitch from './components/LanguageSwitch';
import StatusPill from './components/StatusPill';
import ThemeSwitch from './components/ThemeSwitch';
import { ThemeContext, useThemeState } from './theme';
import { ADMIN_SHOT, ANY_READY, PHONE_SHOTS } from './media';
import {
  ACCESS_STEPS,
  ADMIN_PAGES,
  ADMIN_URL,
  APP_VERSION,
  AUTHOR_URL,
  FACTS,
  HERO_SAMPLE,
  READING_POINTS,
  SAME_DIGITS,
  SAME_KEY_PLATES,
  SECURITY_POINTS,
  STATUS_GROUPS,
  STEPS,
} from './content';

// Section anchors stay as they are in every language; only the labels change.
const NAV = [
  { href: '#fonctionnement', label: 'how' },
  { href: '#statuts', label: 'statuses' },
  { href: '#lecture', label: 'reading' },
  { href: '#administration', label: 'admin' },
  { href: '#acces', label: 'access' },
] as const;

function Header() {
  const { t } = useI18n();
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label={t.header.brandHome}>
          <BrandMark size={24} />
          <span>Mattrak</span>
        </a>
        <nav className="site-nav" aria-label={t.header.sections}>
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {t.header.nav[n.label]}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <LanguageSwitch />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}

// The page's one action: the admin panel. Agents get the app from the company, so there is no
// download anywhere.
function AdminButton() {
  const { t } = useI18n();
  return (
    <a className="btn btn-primary" href={ADMIN_URL}>
      {t.adminCta}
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
  const { t } = useI18n();
  return (
    <figure className="card result">
      <p className="label">{t.hero.sampleTitle}</p>
      <div className="result-head">
        <Plate plate={HERO_SAMPLE.plate} size="lg" />
        <div className="pills">
          {HERO_SAMPLE.statuses.map((s) => (
            <StatusPill key={s} status={s} size="lg" />
          ))}
        </div>
      </div>
      <dl className="rows">
        {HERO_SAMPLE.rows.map((key) => (
          <div key={key}>
            <dt>{t.hero.sampleRows[key].term}</dt>
            <dd>{t.hero.sampleRows[key].value}</dd>
          </div>
        ))}
      </dl>
      <p className="result-note">
        <Icon name="flag" size={16} />
        <span>{t.hero.sampleReport}</span>
      </p>
      <figcaption>{t.hero.sampleNote}</figcaption>
    </figure>
  );
}

function Hero() {
  const { t } = useI18n();
  const tagline = [t.hero.tagline.first, t.hero.tagline.last];
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <BrandMark size={64} className="hero-mark" />
          <p className="label">{t.hero.label}</p>
          <h1 id="hero-title">
            {tagline.map((line, i) => (
              <span key={line} className={i === tagline.length - 1 ? 'h1-line h1-tail' : 'h1-line'}>
                {line}{' '}
              </span>
            ))}
          </h1>
          <p className="lede">{t.hero.lede}</p>
          <div className="actions">
            <AdminButton />
            <a className="btn btn-ghost" href="#fonctionnement">
              <Icon name="arrowDown" size={16} />
              {t.hero.how}
            </a>
          </div>
          <p className="meta">
            {[t.hero.meta.platforms, t.hero.meta.provided, t.hero.meta.version(APP_VERSION)].join(' · ')}
          </p>
        </div>
        <ResultCard />
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useI18n();
  return (
    <section className="block" id="fonctionnement" aria-labelledby="how-title">
      <div className="wrap">
        <SectionHead id="how-title" label={t.how.label} title={t.how.title}>
          {t.how.lede}
        </SectionHead>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.key} className="card step">
              <div className="step-top">
                <span className="card-icon">
                  <Icon name={s.icon} />
                </span>
                <span className="num" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3>{t.how.steps[s.key].title}</h3>
              <p>{t.how.steps[s.key].body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Screens() {
  const { t } = useI18n();
  return (
    <section className="block" id="ecrans" aria-labelledby="screens-title">
      <div className="wrap">
        <SectionHead id="screens-title" label={t.screens.label} title={t.screens.title}>
          {t.screens.lede}
        </SectionHead>
        <div className="phones">
          {PHONE_SHOTS.map((s) => (
            <PhoneShot key={s.id} shot={s} />
          ))}
        </div>
        {ANY_READY ? <p className="sample-note">{t.screens.sampleData}</p> : null}
      </div>
    </section>
  );
}

function Statuses() {
  const { t } = useI18n();
  return (
    <section className="block" id="statuts" aria-labelledby="statuses-title">
      <div className="wrap split">
        <SectionHead id="statuses-title" label={t.statuses.label} title={t.statuses.title}>
          {t.statuses.lede}
        </SectionHead>
        <div className="card statuses">
          {STATUS_GROUPS.map((g) => (
            <div key={g.key} className="status-group">
              <h3 className="caption-title">{t.statuses.groups[g.key]}</h3>
              <dl>
                {g.items.map((status) => (
                  <div key={status} className="status-row">
                    <dt>
                      <StatusPill status={status} />
                    </dt>
                    <dd>{t.statuses.bodies[status]}</dd>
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

function Points({ items }: { items: { key: string; icon: IconName; title: string; body: string }[] }) {
  return (
    <ul className="points">
      {items.map((p) => (
        <li key={p.key}>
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
  const { t } = useI18n();
  return (
    <section className="block" id="lecture" aria-labelledby="reading-title">
      <div className="wrap">
        <SectionHead id="reading-title" label={t.reading.label} title={t.reading.title}>
          {t.reading.lede}
        </SectionHead>
        <div className="split demos">
          <div className="card demo">
            <h3>{t.reading.sameKeyTitle}</h3>
            <div className="key-demo">
              <ul className="plates" aria-label={t.reading.sameKeyAria}>
                {SAME_KEY_PLATES.map((p) => (
                  <li key={p}>
                    <Plate plate={p} />
                  </li>
                ))}
              </ul>
              <p className="key-result">
                <Icon name="arrowRight" size={16} />
                <span>{t.reading.sameKeyVehicle}</span>
              </p>
            </div>
            <p className="demo-body">{t.reading.sameKeyBody}</p>
          </div>
          <div className="card demo">
            <h3>{t.reading.digitsTitle}</h3>
            <p className="reading-field">
              <span className="caption-title">{t.reading.readingLabel}</span>
              <code dir="ltr">{SAME_DIGITS.reading}</code>
            </p>
            <p className="matches-title">{t.reading.matchesTitle}</p>
            <ul className="matches">
              {SAME_DIGITS.matches.map((m) => (
                <li key={m.plate}>
                  <Plate plate={m.plate} size="sm" />
                  <span className="match-vehicle">{t.reading.matchVehicles[m.vehicle]}</span>
                </li>
              ))}
            </ul>
            <p className="demo-body">{t.reading.digitsBody}</p>
          </div>
        </div>
        <Points items={READING_POINTS.map((p) => ({ ...p, ...t.reading.points[p.key] }))} />
      </div>
    </section>
  );
}

function Admin() {
  const { t } = useI18n();
  return (
    <section className="block" id="administration" aria-labelledby="admin-title">
      <div className="wrap">
        <SectionHead id="admin-title" label={t.admin.label} title={t.admin.title}>
          {t.admin.lede}
        </SectionHead>
        <div className="admin-shot">
          <DesktopShot shot={ADMIN_SHOT} />
        </div>
        <Points items={ADMIN_PAGES.map((p) => ({ ...p, ...t.admin.pages[p.key] }))} />
        <div className="cta-row">
          <AdminButton />
          <p className="meta">{t.adminOnly}</p>
        </div>
      </div>
    </section>
  );
}

function Security() {
  const { t } = useI18n();
  return (
    <section className="block" id="securite" aria-labelledby="security-title">
      <div className="wrap split">
        <div>
          <SectionHead id="security-title" label={t.security.label} title={t.security.title}>
            {t.security.lede}
          </SectionHead>
          <div className="card facts">
            <dl>
              {FACTS.map((key) => (
                <div key={key}>
                  <dt>{t.security.facts[key].term}</dt>
                  <dd>{t.security.facts[key].value}</dd>
                </div>
              ))}
              <div>
                <dt>{t.security.versionTerm}</dt>
                <dd>{APP_VERSION}</dd>
              </div>
            </dl>
            <p className="facts-note">{t.security.factsNote}</p>
          </div>
        </div>
        <ul className="card privacy">
          {SECURITY_POINTS.map((key) => (
            <li key={key}>
              <h3>{t.security.points[key].title}</h3>
              <p>{t.security.points[key].body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Access() {
  const { t } = useI18n();
  return (
    <section className="block" id="acces" aria-labelledby="access-title">
      <div className="wrap">
        <SectionHead id="access-title" label={t.access.label} title={t.access.title}>
          {t.access.lede}
        </SectionHead>
        <div className="split access-grid">
          <div>
            <h3 className="caption-title">{t.access.forAgents}</h3>
            <ol className="access-list">
              {ACCESS_STEPS.map((key, i) => (
                <li key={key}>
                  <span className="num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <strong>{t.access.steps[key].title}</strong>
                    <p>{t.access.steps[key].body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="caption-title">{t.access.forAdmin}</h3>
            <div className="card admin-card">
              <p>{t.access.adminCard}</p>
              <AdminButton />
              <p className="meta">{t.adminOnly}</p>
            </div>
          </div>
        </div>
        <p className="access-contact">
          {t.access.contactQuestion} <a href={AUTHOR_URL}>{t.access.contactLink}</a>.
        </p>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p className="footer-brand">
          <BrandMark size={20} />
          <span>{t.footer.tagline(APP_VERSION)}</span>
        </p>
        <p>
          {t.footer.designedBy} <a href={AUTHOR_URL}>Yassine Ben Zriouil</a>
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const theme = useThemeState();
  const { t } = useI18n();
  // index.html carries the English title for crawlers; the tab follows the chosen language.
  useEffect(() => {
    document.title = t.meta.title;
  }, [t]);
  return (
    <ThemeContext value={theme}>
      <a className="skip" href="#main">
        {t.skip}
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
