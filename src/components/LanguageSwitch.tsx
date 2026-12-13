import { useI18n } from "../i18n/admin";
import { type Lang, LANGS } from "../i18n/core";
import { onRadioKeyDown } from "./ui";

/**
 * EN | FR (YBZ segmented control), a radio group that arrow keys move
 * through, like ThemeSwitch. Each option is named in its own language.
 * `compact` keeps the segments to their two letters (the login page's top
 * bar); otherwise the track fills its row (the sidebar footer, the More sheet).
 */
export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
    const { t, lang, setLang } = useI18n();
    return (
        <div
            className={compact ? "segmented segmented-lang" : "segmented"}
            role="radiogroup"
            aria-label={t.language.label}
            onKeyDown={(e) => onRadioKeyDown<Lang>(e, LANGS, lang, setLang)}
        >
            {LANGS.map((value) => (
                <button
                    key={value}
                    type="button"
                    role="radio"
                    lang={value}
                    aria-checked={lang === value}
                    aria-label={t.language[value]}
                    tabIndex={lang === value ? 0 : -1}
                    className={lang === value ? "segment active" : "segment"}
                    onClick={() => setLang(value)}
                >
                    {value.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
