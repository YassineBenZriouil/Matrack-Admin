import { useSyncExternalStore } from "react";

/**
 * The UI language, shared by the landing page and the admin dashboard.
 * Stored in localStorage.language as "en" | "fr". Nothing stored means
 * English: the browser locale is never read. <html lang> follows it.
 *
 * This file holds only the store. The string tables live next to it, one
 * per app (landing.ts, admin.ts), so each app's chunk carries only its own
 * text. Each table is an `en` object and an `fr` object typed as `typeof en`,
 * so a key missing from either fails typecheck.
 */
export type Lang = "en" | "fr";
export const LANGS: readonly Lang[] = ["en", "fr"];

const STORAGE_KEY = "language";

function readLang(): Lang {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "en" || stored === "fr") return stored;
    } catch {
        // Storage blocked: fall through to the default.
    }
    return "en";
}

let lang: Lang = readLang();
const listeners = new Set<() => void>();

function apply() {
    document.documentElement.lang = lang;
    listeners.forEach((l) => l());
}

apply();

export function getLang(): Lang {
    return lang;
}

export function setLang(next: Lang) {
    lang = next;
    try {
        localStorage.setItem(STORAGE_KEY, next);
    } catch {
        // Private mode: the choice lasts for this page only.
    }
    apply();
}

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

export function useLang(): Lang {
    return useSyncExternalStore(subscribe, () => lang);
}

/** The Intl locale for dates and numbers: en-GB (day first) or fr-FR. */
export function localeOf(l: Lang): "en-GB" | "fr-FR" {
    return l === "fr" ? "fr-FR" : "en-GB";
}

const plurals = { en: new Intl.PluralRules("en-GB"), fr: new Intl.PluralRules("fr-FR") };
const numbers = { en: new Intl.NumberFormat("en-GB"), fr: new Intl.NumberFormat("fr-FR") };

/** A number in the language's format: "1,234" or "1 234". */
export function formatNumber(l: Lang, n: number): string {
    return numbers[l].format(n);
}

/**
 * "1 vehicle" / "3 vehicles", with the language's plural rules: in English 0
 * takes the plural ("0 vehicles"), in French the singular ("0 véhicule").
 */
export function countIn(l: Lang, n: number, one: string, many: string): string {
    return `${numbers[l].format(n)} ${plurals[l].select(n) === "one" ? one : many}`;
}

/** Quotation marks around text: “text” in English, « text » in French (with no-break spaces). */
export function quoteIn(l: Lang, text: string): string {
    return l === "fr" ? `\u00ab\u00a0${text}\u00a0\u00bb` : `\u201c${text}\u201d`;
}
