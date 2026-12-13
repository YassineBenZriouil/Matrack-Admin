import { useMemo, useState } from "react";
import { Link } from "react-router";

import { plateForDisplay } from "@shared/model";
import { IconMapPin } from "../components/icons";
import { Notice, PageHeader, StatusBadge, TableState, Tabs } from "../components/ui";
import { useI18n } from "../i18n/admin";
import { useAdmin } from "../lib/auth";
import { formatDateTime, seconds } from "../lib/dates";
import { errorMessage } from "../lib/errors";
import {
    fullName,
    type RentalDoc,
    rentalsQuery,
    type ReportDoc,
    reportsQuery,
    setReportResolved,
    type UserDoc,
    useLive,
    usersQuery,
    vehicleKey,
    type VehicleDoc,
    vehiclesQuery,
} from "../lib/data";

type View = "open" | "resolved";

export function Reports() {
    const { user } = useAdmin();
    const reports = useLive<ReportDoc>(reportsQuery);
    const vehicles = useLive<VehicleDoc>(vehiclesQuery);
    const rentals = useLive<RentalDoc>(rentalsQuery);
    const users = useLive<UserDoc>(usersQuery);
    const { t } = useI18n();
    const [view, setView] = useState<View>("open");
    const [busyId, setBusyId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const vehicleById = useMemo(() => new Map(vehicles.items.map((v) => [v.id, v])), [vehicles.items]);
    const vehicleByKey = useMemo(() => new Map(vehicles.items.map((v) => [vehicleKey(v), v])), [vehicles.items]);
    const rentalById = useMemo(() => new Map(rentals.items.map((r) => [r.id, r])), [rentals.items]);
    const userById = useMemo(() => new Map(users.items.map((u) => [u.id, u])), [users.items]);

    const openCount = reports.items.filter((r) => !r.resolved).length;
    const shown = useMemo(
        () =>
            reports.items
                .filter((r) => (view === "open" ? !r.resolved : r.resolved))
                .sort((a, b) =>
                    view === "open"
                        ? seconds(b.createdAt) - seconds(a.createdAt)
                        : seconds(b.resolvedAt) - seconds(a.resolvedAt)
                ),
        [reports.items, view]
    );

    const toggle = async (r: ReportDoc) => {
        setBusyId(r.id);
        setError(null);
        try {
            await setReportResolved(r.id, !r.resolved, user.uid);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageHeader
                title={t.nav.reports}
                subtitle={t.reports.subtitle}
            />
            {error ? (
                <Notice tone="error" onClose={() => setError(null)}>
                    {error}
                </Notice>
            ) : null}

            <Tabs
                label={t.reports.tabsLabel}
                value={view}
                onChange={setView}
                options={[
                    { key: "open", label: t.reports.open, count: openCount },
                    { key: "resolved", label: t.reports.resolved, count: reports.items.length - openCount },
                ]}
            />

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">{t.common.plate}</th>
                            <th scope="col">{t.reports.rental}</th>
                            <th scope="col">{t.common.agent}</th>
                            <th scope="col">{t.common.date}</th>
                            <th scope="col">{t.reports.note}</th>
                            <th scope="col">{t.reports.position}</th>
                            <th scope="col" className="actions-col">{t.common.actions}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((r) => {
                            const vehicle =
                                (r.vehicleId ? vehicleById.get(r.vehicleId) : undefined) ??
                                (r.plateKey ? vehicleByKey.get(r.plateKey) : undefined);
                            const rental = r.rentalId ? rentalById.get(r.rentalId) : undefined;
                            const agent = userById.get(r.agentUid);
                            const resolver = r.resolvedBy ? userById.get(r.resolvedBy) : undefined;
                            return (
                                <tr key={r.id}>
                                    <td>
                                        {vehicle ? (
                                            <Link className="plate" to={`/vehicules?id=${vehicle.id}`}>
                                                {plateForDisplay(r.plate || vehicle.plate)}
                                            </Link>
                                        ) : (
                                            <>
                                                <span className="plate">{r.plate ? plateForDisplay(r.plate) : "—"}</span>
                                                <div className="small muted">{t.reports.unknownVehicle}</div>
                                            </>
                                        )}
                                    </td>
                                    <td>
                                        {rental ? (
                                            <div className="stack-tight">
                                                <Link to={`/locations?id=${rental.id}`}>{rental.clientName || t.reports.view}</Link>
                                                <StatusBadge status={rental.status} />
                                            </div>
                                        ) : r.rentalId ? (
                                            <span className="muted small">{t.reports.rentalDeleted}</span>
                                        ) : (
                                            <span className="muted">—</span>
                                        )}
                                    </td>
                                    <td>
                                        {agent ? fullName(agent) || agent.email : r.agentEmail || "—"}
                                        {agent && fullName(agent) ? <div className="small muted">{r.agentEmail}</div> : null}
                                    </td>
                                    <td className="nowrap">
                                        {formatDateTime(r.createdAt)}
                                        {r.resolved ? (
                                            <div className="small muted">
                                                {t.reports.handledOn(
                                                    formatDateTime(r.resolvedAt),
                                                    resolver ? fullName(resolver) || resolver.email : null
                                                )}
                                            </div>
                                        ) : null}
                                    </td>
                                    <td className="note-cell">{r.note || <span className="muted">—</span>}</td>
                                    <td className="nowrap">
                                        {r.location ? (
                                            <a
                                                href={`https://www.google.com/maps?q=${r.location.latitude},${r.location.longitude}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="map-link"
                                            >
                                                <IconMapPin size={14} />
                                                {t.reports.openMap}
                                            </a>
                                        ) : (
                                            <span className="muted">{t.reports.notProvided}</span>
                                        )}
                                        {r.location?.accuracy != null ? (
                                            <div className="small muted">± {Math.round(r.location.accuracy)} m</div>
                                        ) : null}
                                    </td>
                                    <td className="actions-col">
                                        <button
                                            type="button"
                                            className="button small"
                                            disabled={busyId === r.id}
                                            onClick={() => void toggle(r)}
                                        >
                                            {r.resolved ? t.reports.reopen : t.reports.markHandled}
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <TableState
                    loading={reports.loading}
                    error={reports.error}
                    empty={shown.length === 0}
                    emptyText={
                        view === "open"
                            ? t.reports.emptyOpen
                            : t.reports.emptyResolved
                    }
                />
            </div>
        </>
    );
}
