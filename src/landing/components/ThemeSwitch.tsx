// Dark / Light / Auto segmented control (YBZ tab track), the same three choices as the app's
// settings. A radio group: arrow keys move the choice, and only the checked option is in the
// tab order.
import { useRef, type KeyboardEvent } from 'react';
import { useI18n } from '../../i18n/landing';
import { useTheme, type ThemePref } from '../theme';

const OPTIONS: ThemePref[] = ['dark', 'light', 'system'];

export default function ThemeSwitch() {
  const { pref, choose } = useTheme();
  const { t } = useI18n();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + OPTIONS.length) % OPTIONS.length;
    const next = OPTIONS[n];
    if (!next) return;
    choose(next);
    refs.current[n]?.focus();
  };

  return (
    <div className="segmented" role="radiogroup" aria-label={t.theme.label}>
      {OPTIONS.map((value, i) => {
        const on = value === pref;
        return (
          <button
            key={value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => choose(value)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.theme[value]}
          </button>
        );
      })}
    </div>
  );
}
