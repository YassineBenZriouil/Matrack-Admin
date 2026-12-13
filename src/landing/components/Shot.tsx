// A capture in its device frame: a phone outline for the app, a browser window for the admin
// panel. The capture follows the page theme (<id>-dark.webp or <id>-light.webp); the page theme
// can differ from the OS (Sombre / Clair / Auto), so this reads the resolved theme from React
// rather than using a prefers-color-scheme <picture> source.
//
// Until both files of a shot are in public/media/ (src/media.ts), the frame holds a neutral
// placeholder (the screen's icon and name) and no image is requested. The placeholder is hidden
// from screen readers: the figure's caption already names the screen.
import Icon from './Icon';
import { ADMIN_HOST } from '../content';
import { isReady, shotFile, type Shot } from '../media';
import { useTheme } from '../theme';

function Screen({ shot }: { shot: Shot }) {
  const { resolved } = useTheme();
  if (isReady(shot)) {
    return (
      <img
        className="screen-img"
        src={`/media/${shotFile(shot, resolved)}`}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <div className="screen-empty" aria-hidden="true">
      <Icon name={shot.icon} size={24} />
      <span className="screen-empty-title">{shot.title}</span>
      <span className="screen-empty-note">Capture à venir</span>
    </div>
  );
}

export function PhoneShot({ shot }: { shot: Shot }) {
  const ready = isReady(shot);
  return (
    <figure className="shot shot-phone">
      <div className={ready ? 'phone' : 'phone phone-empty'}>
        <div className="phone-screen">
          {ready ? null : <span className="phone-island" aria-hidden="true" />}
          <Screen shot={shot} />
          {ready ? null : <span className="phone-home" aria-hidden="true" />}
        </div>
      </div>
      <figcaption>
        <strong>{shot.title}</strong>
        <span>{shot.caption}</span>
      </figcaption>
    </figure>
  );
}

export function DesktopShot({ shot }: { shot: Shot }) {
  return (
    <figure className="shot shot-desktop">
      <div className="browser">
        <div className="browser-bar" aria-hidden="true">
          <span className="browser-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="browser-url">{ADMIN_HOST}</span>
        </div>
        <div className="browser-screen">
          <Screen shot={shot} />
        </div>
      </div>
      <figcaption>
        <strong>{shot.title}</strong>
        <span>{shot.caption}</span>
      </figcaption>
    </figure>
  );
}
