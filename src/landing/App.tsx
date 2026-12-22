import { useEffect, type ReactNode } from 'react';
import { formatNumber, localeOf, type Lang } from '../i18n/core';
import { useI18n } from '../i18n/landing';
import BrandMark from './components/BrandMark';
import Icon, { type IconName } from './components/Icon';
import Plate from './components/Plate';
import QrCode from './components/QrCode';
import { DesktopShot, PhoneShot } from './components/Shot';
import LanguageSwitch from './components/LanguageSwitch';
import StatusPill from './components/StatusPill';
import ThemeSwitch from './components/ThemeSwitch';
import { ThemeContext, useThemeState } from './theme';
import { ADMIN_SHOT, ANY_READY, PHONE_SHOTS } from './media';
import { DOWNLOADS, type Download } from './downloads';
import { PLATFORM } from './platform';
import {
  ACCESS_STEPS,
  ADMIN_PAGES,
  ADMIN_URL,
  ANDROID_STEPS,
  APP_VERSION,
  AUTHOR_URL,
  FACTS,
  HERO_SAMPLE,
  IOS_STEPS,
  READING_POINTS,
  SAME_DIGITS,
  SAME_KEY_PLATES,
  SECURITY_POINTS,
  SIDELOAD_TOOLS,
  STATUS_GROUPS,
  STEPS,
} from './content';

// Section anchors stay as they are in every language; only the labels change.
const NAV = [
  { href: '#fonctionnement', label: 'how' },
  { href: '#telechargement', label: 'download' },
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

// The admin panel, for the company's administrators. Agents get the app from the "Get the app"
// section (GetTheApp below), whose links live in downloads.ts only.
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
            <a className="btn btn-ghost" href="#telechargement">
              <Icon name="download" size={16} />
              {t.hero.download}
            </a>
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

/* ------------------------------------------------------------ get the app */

// Agents download the app here: one card per platform, each with its install steps. The links
// are in downloads.ts only, and a card whose link is null says "Not available yet" instead of
// drawing a button, so the page never shows a dead link. The visitor's own platform comes first
// and is marked; on a computer each button gets a QR code that opens the same link on the phone.
type Os = 'android' | 'ios';

const OS_ORDER: Os[] = PLATFORM === 'ios' ? ['ios', 'android'] : ['android', 'ios'];
const ANY_DOWNLOAD = DOWNLOADS.android.url !== null || DOWNLOADS.ios.url !== null;

/** downloads.ts `updated` (YYYY-MM-DD) as a day in the page's language, or null if malformed. */
function formatDay(lang: Lang, ymd: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  const day = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(day.getTime())) return null;
  return new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'long', year: 'numeric' }).format(day);
}

function DownloadAction({ os, item }: { os: Os; item: Download }) {
  const { t, lang } = useI18n();
  if (!item.url) {
    return (
      <p className="dl-pending">
        <Icon name="clock" size={16} />
        <span>{t.download.notYet}</span>
      </p>
    );
  }
  const details = [item.file];
  if (item.size !== undefined) details.push(t.download.size(formatNumber(lang, item.size)));
  // On the visitor's own phone (and on a computer, for both) the button is the section's action.
  const primary = PLATFORM === os || PLATFORM === 'desktop';
  return (
    <div className="dl-action">
      <div className="dl-button">
        <a className={primary ? 'btn btn-primary' : 'btn btn-ghost'} href={item.url} download={item.file}>
          <Icon name="download" size={16} />
          {t.download[os].button}
        </a>
        <p className="meta">{details.join(' · ')}</p>
      </div>
      {PLATFORM === 'desktop' ? (
        <figure className="dl-qr">
          <QrCode value={item.url} label={t.download.qrLabel(item.file)} />
          <figcaption>{t.download.qrNote}</figcaption>
        </figure>
      ) : null}
    </div>
  );
}

function InstallSteps({ items }: { items: { key: string; title: string; body: ReactNode }[] }) {
  return (
    <ol className="dl-steps">
      {items.map((s, i) => (
        <li key={s.key}>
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
  );
}

function AndroidSteps() {
  const { t } = useI18n();
  const steps = t.download.android.steps;
  return <InstallSteps items={ANDROID_STEPS.map((key) => ({ key, ...steps[key] }))} />;
}

function IosSteps() {
  const { t } = useI18n();
  const steps = t.download.ios.steps;
  const { altstore, sideloadly } = SIDELOAD_TOOLS;
  return (
    <InstallSteps
      items={IOS_STEPS.map((key) =>
        key === 'sideload'
          ? {
              key,
              title: steps.sideload.title,
              body: (
                <>
                  {steps.sideload.body.before}
                  <a href={altstore.url}>{altstore.name}</a>
                  {steps.sideload.body.or}
                  <a href={sideloadly.url}>{sideloadly.name}</a>
                  {steps.sideload.body.after}
                </>
              ),
            }
          : { key, ...steps[key] },
      )}
    />
  );
}

function DownloadCard({ os }: { os: Os }) {
  const { t } = useI18n();
  const mine = PLATFORM === os;
  return (
    <article className={mine ? 'card dl-card dl-mine' : 'card dl-card'} aria-labelledby={`dl-${os}-title`}>
      <div className="dl-head">
        <span className="card-icon">
          <Icon name="phone" />
        </span>
        <h3 id={`dl-${os}-title`}>{t.download[os].title}</h3>
        {mine ? <span className="dl-badge">{t.download.yourPhone}</span> : null}
      </div>
      <DownloadAction os={os} item={DOWNLOADS[os]} />
      {os === 'android' ? <AndroidSteps /> : <IosSteps />}
    </article>
  );
}

function GetTheApp() {
  const { t, lang } = useI18n();
  const day = ANY_DOWNLOAD ? formatDay(lang, DOWNLOADS.updated) : null;
  return (
    <section className="block" id="telechargement" aria-labelledby="download-title">
      <div className="wrap">
        <SectionHead id="download-title" label={t.download.label} title={t.download.title}>
          {t.download.lede}
        </SectionHead>
        <div className="dl-grid">
          {OS_ORDER.map((os) => (
            <DownloadCard key={os} os={os} />
          ))}
        </div>
        {day ? <p className="meta dl-updated">{t.download.updated(day)}</p> : null}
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
        <GetTheApp />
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
