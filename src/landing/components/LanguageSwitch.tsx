// EN | FR segmented control (YBZ tab track), next to the theme switch. A radio group like
// ThemeSwitch: arrow keys move the choice, and only the checked option is in the tab order.
// Each option is named in its own language. The choice is shared with the admin dashboard
// (localStorage.language, src/i18n/core.ts).
import { useRef, type KeyboardEvent } from 'react';
import { LANGS } from '../../i18n/core';
import { useI18n } from '../../i18n/landing';

export default function LanguageSwitch() {
  const { t, lang, setLang } = useI18n();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + LANGS.length) % LANGS.length;
    const next = LANGS[n];
    if (!next) return;
    setLang(next);
    refs.current[n]?.focus();
  };

  return (
    <div className="segmented segmented-lang" role="radiogroup" aria-label={t.language.label}>
      {LANGS.map((value, i) => {
        const on = value === lang;
        return (
          <button
            key={value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            lang={value}
            aria-checked={on}
            aria-label={t.language[value]}
            tabIndex={on ? 0 : -1}
            onClick={() => setLang(value)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {value.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
