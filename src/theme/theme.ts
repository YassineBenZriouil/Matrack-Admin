import { useSyncExternalStore } from "react";

/**
 * One theme state for the panel (YBZ Design System, theme-switching pattern).
 * Stored in localStorage.theme as "dark" | "light" | "system"; nothing stored
 * means dark, the YBZ default. The inline script in index.html applies the same
 * rule before first paint, so the two must agree on key, values and default.
 * The tokens (style/ybz-tokens.css) are dark at :root and light under .light.
 */
export type ThemePreference = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

const STORAGE_KEY = "theme";
const lightQuery = () => window.matchMedia("(prefers-color-scheme: light)");

function readPreference(): ThemePreference {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "light" || stored === "dark" || stored === "system") return stored;
        // "auto" is the value other YBZ products write on a shared origin.
        if (stored === "auto") return "system";
    } catch {
        // Storage blocked: fall through to the default.
    }
    return "dark";
}

function resolve(p: ThemePreference): ResolvedTheme {
    if (p === "system") return lightQuery().matches ? "light" : "dark";
    return p;
}

let preference: ThemePreference = readPreference();
let resolved: ResolvedTheme = resolve(preference);
const listeners = new Set<() => void>();

function apply() {
    resolved = resolve(preference);
    const root = document.documentElement;
    root.classList.toggle("light", resolved === "light");
    root.style.colorScheme = resolved;
    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", resolved === "light" ? "#f5f5f7" : "#000000");
    listeners.forEach((l) => l());
}

apply();
// Auto is live: follow the OS while the preference is "system".
lightQuery().addEventListener("change", () => {
    if (preference === "system") apply();
});

export function setThemePreference(next: ThemePreference) {
    preference = next;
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

export function useThemePreference(): ThemePreference {
    return useSyncExternalStore(subscribe, () => preference);
}

/** The theme on screen. Canvas code that paints with token values re-reads them when this changes. */
export function useResolvedTheme(): ResolvedTheme {
    return useSyncExternalStore(subscribe, () => resolved);
}

/** A token's value as declared on <html> in the theme on screen (re-read on theme change). */
export function useTokenValue(name: `--${string}`): string {
    const theme = useResolvedTheme();
    return useSyncExternalStore(subscribe, () => readToken(name, theme));
}

const tokenCache = new Map<string, string>();
function readToken(name: string, theme: ResolvedTheme): string {
    const key = `${theme}:${name}`;
    let value = tokenCache.get(key);
    if (value === undefined) {
        value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        // Only cache a real value: the stylesheet may not be applied yet.
        if (value) tokenCache.set(key, value);
    }
    return value;
}
