import { NavLink, Outlet } from "react-router";

import { useAuth, useAdmin } from "../lib/auth";
import { fullName, openReportsQuery, useLive } from "../lib/data";

export function Layout() {
    const { logout } = useAuth();
    const { profile, user } = useAdmin();
    const openReports = useLive<{ id: string }>(openReportsQuery);
    const count = openReports.items.length;

    return (
        <div className="shell">
            <aside className="sidebar">
                <div className="brand">
                    Mattrak <span className="muted">Admin</span>
                </div>
                <nav className="nav">
                    <NavLink to="/locations">Locations</NavLink>
                    <NavLink to="/vehicules">Véhicules</NavLink>
                    <NavLink to="/signalements">
                        Signalements
                        {count > 0 ? (
                            <span className="nav-count" aria-label={`${count} ouverts`}>
                                {count}
                            </span>
                        ) : null}
                    </NavLink>
                    <NavLink to="/agents">Agents</NavLink>
                    <NavLink to="/scans">Scans</NavLink>
                </nav>
                <div className="account">
                    <div className="account-name">{fullName(profile) || "Administrateur"}</div>
                    <div className="muted small">{user.email}</div>
                    <button type="button" className="button subtle" onClick={() => void logout()}>
                        Déconnexion
                    </button>
                </div>
            </aside>
            <main className="content">
                <Outlet />
            </main>
        </div>
    );
}
