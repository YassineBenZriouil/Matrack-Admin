import { type ThemePreference, setThemePreference, useThemePreference } from "../theme/theme";
import { IconAuto, IconMoon, IconSun } from "./icons";
import { onRadioKeyDown } from "./ui";

const OPTIONS: Array<{ value: ThemePreference; label: string; Icon: typeof IconSun }> = [
    { value: "dark", label: "Sombre", Icon: IconMoon },
    { value: "light", label: "Clair", Icon: IconSun },
    { value: "system", label: "Auto", Icon: IconAuto },
];
const VALUES = OPTIONS.map((o) => o.value);

/**
 * Sombre / Clair / Auto (YBZ segmented control, theme-switching pattern), a
 * radio group that arrow keys move through. The full control shows the words
 * only, as the YBZ segmented control does: the three French labels fit the
 * 200px sidebar with segments sized to their label. `compact` shows the icons
 * only, each named by aria-label and a tooltip (the login page's top bar).
 */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
    const current = useThemePreference();
    return (
        <div
            className={compact ? "segmented segmented-compact" : "segmented"}
            role="radiogroup"
            aria-label="Thème"
            onKeyDown={(e) => onRadioKeyDown(e, VALUES, current, setThemePreference)}
        >
            {OPTIONS.map(({ value, label, Icon }) => (
                <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={current === value}
                    tabIndex={current === value ? 0 : -1}
                    aria-label={compact ? label : undefined}
                    title={compact ? label : undefined}
                    className={current === value ? "segment active" : "segment"}
                    onClick={() => setThemePreference(value)}
                >
                    {compact ? <Icon size={14} /> : label}
                </button>
            ))}
        </div>
    );
}
