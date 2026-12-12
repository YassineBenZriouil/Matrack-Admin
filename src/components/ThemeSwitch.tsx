import { type ThemePreference, setThemePreference, useThemePreference } from "../theme/theme";
import { IconAuto, IconMoon, IconSun } from "./icons";

const OPTIONS: Array<{ value: ThemePreference; label: string; Icon: typeof IconSun }> = [
    { value: "dark", label: "Sombre", Icon: IconMoon },
    { value: "light", label: "Clair", Icon: IconSun },
    { value: "system", label: "Auto", Icon: IconAuto },
];

/** Dark / Clair / Auto segmented control (YBZ segmented control, theme-switching pattern). */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
    const current = useThemePreference();
    return (
        <div className={compact ? "segmented segmented-compact" : "segmented"} role="radiogroup" aria-label="Thème">
            {OPTIONS.map(({ value, label, Icon }) => (
                <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={current === value}
                    aria-label={compact ? label : undefined}
                    title={compact ? label : undefined}
                    className={current === value ? "segment active" : "segment"}
                    onClick={() => setThemePreference(value)}
                >
                    <Icon size={14} />
                    {compact ? null : <span>{label}</span>}
                </button>
            ))}
        </div>
    );
}
