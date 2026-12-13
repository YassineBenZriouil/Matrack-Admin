import { type ComponentType, useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";

import { useI18n } from "../i18n/admin";
import { useAdmin, useAuth } from "../lib/auth";
import { fullName, openReportsQuery, useLive } from "../lib/data";
import {
    IconCar,
    IconFlag,
    IconLogout,
    IconMark,
    IconMore,
    IconOverview,
    IconRental,
    IconScan,
    IconUsers,
} from "./icons";
import { LanguageSwitch } from "./LanguageSwitch";
import { ThemeSwitch } from "./ThemeSwitch";
import { lockScroll } from "./ui";

type Page = {
    to: string;
    label: "overview" | "rentals" | "vehicles" | "reports" | "agents" | "scans";
    Icon: ComponentType<{ size?: number }>;
    end?: boolean;
};

/**
 * One registry for the sidebar, the tab bar and the More sheet, so they never
 * disagree. Paths stay as they are in every language; labels come from t.nav.
 */
const PAGES: Page[] = [
    { to: "/", label: "overview", Icon: IconOverview, end: true },
    { to: "/locations", label: "rentals", Icon: IconRental },
    { to: "/vehicules", label: "vehicles", Icon: IconCar },
    { to: "/signalements", label: "reports", Icon: IconFlag },
    { to: "/agents", label: "agents", Icon: IconUsers },
    { to: "/scans", label: "scans", Icon: IconScan },
];
/** The first four sit in the phone tab bar; the rest go in the More sheet. */
const TAB_COUNT = 4;
const REPORTS = "/signalements";

export function Layout() {
    const { logout } = useAuth();
    const { t } = useI18n();
    const { profile, user } = useAdmin();
    const openReports = useLive<{ id: string }>(openReportsQuery);
    const count = openReports.items.length;
    const name = fullName(profile) || t.nav.administrator;
    const { pathname } = useLocation();
    const [sheetOpen, setSheetOpen] = useState(false);
    const [sheetPath, setSheetPath] = useState(pathname);
    const mainRef = useRef<HTMLElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    const moreRef = useRef<HTMLButtonElement>(null);

    // Navigating closes the More sheet (state adjusted during render, not in an effect).
    if (sheetPath !== pathname) {
        setSheetPath(pathname);
        setSheetOpen(false);
    }

    // A new page starts at the top.
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // The page's name is the tab title, in the UI language.
    useEffect(() => {
        const page = PAGES.find((p) => (p.end ? pathname === p.to : pathname.startsWith(p.to)));
        document.title = page ? `${t.nav[page.label]} · Mattrak` : t.common.adminTitle;
    }, [pathname, t]);

    /** Close the More sheet; Escape, the scrim and More give focus back to More. */
    const closeSheet = useCallback((refocus: boolean) => {
        setSheetOpen(false);
        if (refocus) moreRef.current?.focus();
    }, []);

    // While the More sheet is open, focus moves into it and the page behind is
    // inert and does not scroll (the tab bar stays usable, as in YBZ).
    useEffect(() => {
        if (!sheetOpen) return;
        const main = mainRef.current;
        const unlock = lockScroll();
        main?.setAttribute("inert", "");
        sheetRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeSheet(true);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            main?.removeAttribute("inert");
            unlock();
        };
    }, [sheetOpen, closeSheet]);

    const countLabel = count > 0 ? t.nav.openCount(count) : undefined;
    const moreActive = PAGES.slice(TAB_COUNT).some((p) => pathname.startsWith(p.to));

    return (
        <div className="shell">
            <aside className="sidebar">
                <Link to="/" className="brand" aria-label={t.nav.brandHome}>
                    <IconMark size={18} />
                    <span className="brand-name">Mattrak</span>
                    <span className="brand-role">Admin</span>
                </Link>
                <nav className="nav" aria-label={t.nav.sections}>
                    {PAGES.map(({ to, label, Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "nav-row active" : "nav-row")}>
                            <Icon size={14} />
                            <span className="nav-label">{t.nav[label]}</span>
                            {to === REPORTS && count > 0 ? (
                                <span className="nav-count" aria-label={countLabel}>
                                    {count}
                                </span>
                            ) : null}
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar-footer">
                    <div className="account">
                        <div className="account-name">{name}</div>
                        <div className="account-email" title={user.email ?? undefined}>
                            {user.email}
                        </div>
                    </div>
                    <ThemeSwitch />
                    <LanguageSwitch />
                    <button type="button" className="nav-row" onClick={() => void logout()}>
                        <IconLogout size={14} />
                        <span className="nav-label">{t.nav.logout}</span>
                    </button>
                </div>
            </aside>

            <main className="content" ref={mainRef}>
                <Outlet />
            </main>

            <nav className="tabbar" aria-label={t.nav.sections}>
                {PAGES.slice(0, TAB_COUNT).map(({ to, label, Icon, end }) => (
                    <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "tab-item active" : "tab-item")}>
                        <Icon size={20} />
                        <span>{t.nav[label]}</span>
                        {to === REPORTS && count > 0 ? (
                            <span className="tab-dot" aria-label={countLabel}>
                                {count}
                            </span>
                        ) : null}
                    </NavLink>
                ))}
                <button
                    ref={moreRef}
                    type="button"
                    className={moreActive || sheetOpen ? "tab-item active" : "tab-item"}
                    aria-haspopup="dialog"
                    aria-expanded={sheetOpen}
                    aria-controls="more-sheet"
                    onClick={() => (sheetOpen ? closeSheet(true) : setSheetOpen(true))}
                >
                    <IconMore size={20} />
                    <span>{t.nav.more}</span>
                </button>
            </nav>

            <div
                className="sheet-layer"
                hidden={!sheetOpen}
                onMouseDown={(e) => e.target === e.currentTarget && closeSheet(true)}
            >
                <div className="sheet" id="more-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label={t.nav.more}>
                    <div className="sheet-grabber" />
                    <nav className="nav" aria-label={t.nav.moreSections}>
                        {PAGES.slice(TAB_COUNT).map(({ to, label, Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) => (isActive ? "nav-row active" : "nav-row")}
                                onClick={() => setSheetOpen(false)}
                            >
                                <Icon size={16} />
                                <span className="nav-label">{t.nav[label]}</span>
                            </NavLink>
                        ))}
                    </nav>
                    <div className="sheet-divider" />
                    <div className="account">
                        <div className="account-name">{name}</div>
                        <div className="account-email">{user.email}</div>
                    </div>
                    <ThemeSwitch />
                    <LanguageSwitch />
                    <button type="button" className="nav-row" onClick={() => void logout()}>
                        <IconLogout size={16} />
                        <span className="nav-label">{t.nav.logout}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
