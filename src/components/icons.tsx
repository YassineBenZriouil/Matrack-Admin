import type { ReactNode, SVGProps } from "react";

/**
 * Outline icons (YBZ iconography: outline only, currentColor, 14 / 16 / 18px).
 * Drawn on a 24px grid with a 1.75 stroke; decorative unless a label is passed.
 */
type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number; label?: string };

function make(paths: ReactNode) {
    return function Icon({ size = 16, label, ...rest }: IconProps) {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden={label ? undefined : true}
                aria-label={label}
                role={label ? "img" : undefined}
                focusable="false"
                {...rest}
            >
                {paths}
            </svg>
        );
    };
}

export const IconOverview = make(
    <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
);

export const IconRental = make(
    <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 9.5h17M8 3v4M16 3v4M8 14h3" />
    </>
);

export const IconCar = make(
    <>
        <path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5" />
        <path d="M3.5 12h17v4.5h-17z" />
        <path d="M6 16.5V19M18 16.5V19M7.5 14.2h.01M16.5 14.2h.01" />
    </>
);

export const IconFlag = make(
    <>
        <path d="M5 21V4" />
        <path d="M5 4h11l-1.8 4L16 12H5" />
    </>
);

export const IconUsers = make(
    <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.3a6.5 6.5 0 0 1 3.5 5.7" />
    </>
);

export const IconScan = make(
    <>
        <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
        <path d="M7.5 12h9" />
    </>
);

export const IconLogout = make(
    <>
        <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
        <path d="M10 16l-4-4 4-4M6 12h10" />
    </>
);

export const IconSun = make(
    <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
);

export const IconMoon = make(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />);

export const IconAuto = make(
    <>
        <rect x="3" y="4" width="18" height="12.5" rx="2" />
        <path d="M8.5 20h7M12 16.5V20" />
    </>
);

export const IconClose = make(<path d="M6 6l12 12M18 6L6 18" />);

export const IconMore = make(
    <>
        <circle cx="5.5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="18.5" cy="12" r="1" />
    </>
);

export const IconSearch = make(
    <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.4-4.4" />
    </>
);

export const IconPlus = make(<path d="M12 5v14M5 12h14" />);

export const IconTrash = make(
    <>
        <path d="M4.5 7h15M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7" />
        <path d="M6.5 7l.9 12.1a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9L17.5 7M10 11v6M14 11v6" />
    </>
);

export const IconAlert = make(
    <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5v5M12 16.2h.01" />
    </>
);

export const IconCheck = make(
    <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M8.5 12.2l2.4 2.4 4.6-4.9" />
    </>
);

export const IconInfo = make(
    <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5M12 7.8h.01" />
    </>
);

export const IconMapPin = make(
    <>
        <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" />
        <circle cx="12" cy="10" r="2.3" />
    </>
);

export const IconChevronRight = make(<path d="M9.5 6l6 6-6 6" />);

/** The Mattrak mark: a plate outline with a scan line through it. */
/** The Mattrak mark (02 Viseur: scan corners framing a car), in currentColor. */
export function IconMark({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
            <path d="M220 348V284A64 64 0 0 1 284 220H348M676 220H740A64 64 0 0 1 804 284V348M804 676V740A64 64 0 0 1 740 804H676M348 804H284A64 64 0 0 1 220 740V676" fill="none" stroke="currentColor" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round"/>
            <path transform="translate(312 360) scale(1)" fill="currentColor" fillRule="evenodd" d="M146 0H254Q280 0 291.8 23.2L337 112H352A48 48 0 0 1 400 160V230A32 32 0 0 1 368 262V300A20 20 0 0 1 348 320H308A20 20 0 0 1 288 300V262H112V300A20 20 0 0 1 92 320H52A20 20 0 0 1 32 300V262A32 32 0 0 1 0 230V160A48 48 0 0 1 48 112H63L108.2 23.2Q120 0 146 0ZM150 36H250Q262 36 267 47L289 92Q293 100 284 100H116Q107 100 111 92L133 47Q138 36 150 36ZM48 180a28 28 0 1 0 56 0a28 28 0 1 0-56 0ZM296 180a28 28 0 1 0 56 0a28 28 0 1 0-56 0Z"/>
        </svg>
    );
}
