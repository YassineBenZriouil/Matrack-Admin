import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { Layout } from "./components/Layout";
import { useI18n } from "./i18n/admin";
import { useAuth } from "./lib/auth";
import { Agents } from "./pages/Agents";
import { Login } from "./pages/Login";
import { Overview } from "./pages/Overview";
import { Rentals } from "./pages/Rentals";
import { Reports } from "./pages/Reports";
import { Scans } from "./pages/Scans";
import { Vehicles } from "./pages/Vehicles";

function AdminOnly() {
    const { state } = useAuth();
    const { t } = useI18n();
    if (state.status === "checking") return <p className="splash muted">{t.common.loading}</p>;
    if (state.status !== "admin") return <Navigate to="/connexion" replace />;
    return <Layout />;
}

export function App() {
    return (
        <BrowserRouter basename="/admin">
            <Routes>
                <Route path="/connexion" element={<Login />} />
                <Route element={<AdminOnly />}>
                    <Route index element={<Overview />} />
                    <Route path="locations" element={<Rentals />} />
                    <Route path="vehicules" element={<Vehicles />} />
                    <Route path="signalements" element={<Reports />} />
                    <Route path="agents" element={<Agents />} />
                    <Route path="scans" element={<Scans />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
