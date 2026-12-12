import { type ComponentType, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";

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
import { ThemeSwitch } from "./ThemeSwitch";

type Page = { to: string; label: string; Icon: ComponentType<{ size?: number }>; end?: boolean };

/** One registry for the sidebar, the tab bar and the More sheet, so they never disagree. */
const PAGES: Page[] = [
    { to: "/", label: "Aperçu", Icon: IconOverview, end: true },
    { to: "/locations", label: "Locations", Icon: IconRental },
    { to: "/vehicules", label: "Véhicules", Icon: IconCar },
    { to: "/signalements", label: "Signalements", Icon: IconFlag },
    { to: "/agents", label: "Agents", Icon: IconUsers },
    { to: "/scans", label: "Scans", Icon: IconScan },
];
/** The first four sit in the phone tab bar; the rest go in the More sheet. */
const TAB_COUNT = 4;
const REPORTS = "/signalements";

export function Layout() {
    const { logout } = useAuth();
    const { profile, user } = useAdmin();
    const openReports = useLive<{ id: string }>(openReportsQuery);
    const count = openReports.items.length;
    const name = fullName(profile) || "Administrateur";
    const { pathname } = useLocation();
    const [sheetOpen, setSheetOpen] = useState(false);
    const [sheetPath, setSheetPath] = useState(pathname);

    // Navigating closes the More sheet (state adjusted during render, not in an effect).
    if (sheetPath !== pathname) {
        setSheetPath(pathname);
        setSheetOpen(false);
    }

    useEffect(() => {
        if (!sheetOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSheetOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [sheetOpen]);

    const countLabel = count > 0 ? `${count} ouverts` : undefined;
    const moreActive = PAGES.slice(TAB_COUNT).some((p) => pathname.startsWith(p.to));

    return (
        <div className="shell">
            <aside className="sidebar">
                <Link to="/" className="brand" aria-label="Mattrak, aperçu">
                    <IconMark size={18} />
                    <span className="brand-name">Mattrak</span>
                    <span className="brand-role">Admin</span>
                </Link>
                <nav className="nav" aria-label="Sections">
                    {PAGES.map(({ to, label, Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "nav-row active" : "nav-row")}>
                            <Icon size={14} />
                            <span className="nav-label">{label}</span>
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
                    <button type="button" className="nav-row" onClick={() => void logout()}>
                        <IconLogout size={14} />
                        <span className="nav-label">Déconnexion</span>
                    </button>
                </div>
            </aside>

            <main className="content">
                <Outlet />
            </main>

            <nav className="tabbar" aria-label="Sections">
                {PAGES.slice(0, TAB_COUNT).map(({ to, label, Icon, end }) => (
                    <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "tab-item active" : "tab-item")}>
                        <Icon size={20} />
                        <span>{label}</span>
                        {to === REPORTS && count > 0 ? (
                            <span className="tab-dot" aria-label={countLabel}>
                                {count}
                            </span>
                        ) : null}
                    </NavLink>
                ))}
                <button
                    type="button"
                    className={moreActive || sheetOpen ? "tab-item active" : "tab-item"}
                    aria-expanded={sheetOpen}
                    aria-controls="more-sheet"
                    onClick={() => setSheetOpen((o) => !o)}
                >
                    <IconMore size={20} />
                    <span>Plus</span>
                </button>
            </nav>

            <div
                className="sheet-layer"
                hidden={!sheetOpen}
                onMouseDown={(e) => e.target === e.currentTarget && setSheetOpen(false)}
            >
                <div className="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-label="Plus">
                    <div className="sheet-grabber" />
                    <nav className="nav" aria-label="Autres sections">
                        {PAGES.slice(TAB_COUNT).map(({ to, label, Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) => (isActive ? "nav-row active" : "nav-row")}
                                onClick={() => setSheetOpen(false)}
                            >
                                <Icon size={16} />
                                <span className="nav-label">{label}</span>
                            </NavLink>
                        ))}
                    </nav>
                    <div className="sheet-divider" />
                    <div className="account">
                        <div className="account-name">{name}</div>
                        <div className="account-email">{user.email}</div>
                    </div>
                    <ThemeSwitch />
                    <button type="button" className="nav-row" onClick={() => void logout()}>
                        <IconLogout size={16} />
                        <span className="nav-label">Déconnexion</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
