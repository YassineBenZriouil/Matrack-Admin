import { type ComponentType, useMemo } from "react";
import { Link } from "react-router";

import { plateForDisplay } from "@shared/model";
import { CountUpNumber } from "../components/reactbits/CountUp/CountUpNumber";
import { IconCar, IconChevronRight, IconFlag, IconRental, IconUsers } from "../components/icons";
import { Notice, PageHeader, StatusBadge } from "../components/ui";
import { formatDate, formatDateTime, isBeforeToday, seconds } from "../lib/dates";
import { useI18n } from "../i18n/admin";
import {
    fullName,
    isRented,
    openReportsQuery,
    type RentalDoc,
    rentalsByVehicle,
    rentalsQuery,
    type ReportDoc,
    type UserDoc,
    useLive,
    usersQuery,
    vehicleKey,
    type VehicleDoc,
    vehiclesQuery,
    vehicleStatus,
} from "../lib/data";

const LIST_SIZE = 5;

/** Marked Overdue, or due date passed while still open (to be set by hand). */
function needsAttention(r: RentalDoc): boolean {
    if (r.status === "Overdue") return true;
    return r.status !== "Returned" && isBeforeToday(r.dueDate);
}

export function Overview() {
    const rentals = useLive<RentalDoc>(rentalsQuery);
    const vehicles = useLive<VehicleDoc>(vehiclesQuery);
    const users = useLive<UserDoc>(usersQuery);
    const reports = useLive<ReportDoc>(openReportsQuery);
    const { t } = useI18n();

    const vehicleById = useMemo(() => new Map(vehicles.items.map((v) => [v.id, v])), [vehicles.items]);
    const userById = useMemo(() => new Map(users.items.map((u) => [u.id, u])), [users.items]);

    const overdue = rentals.items.filter((r) => r.status === "Overdue").length;
    const unmarked = rentals.items.filter((r) => r.status !== "Overdue" && needsAttention(r)).length;
    const agents = users.items.filter((u) => u.role === "agent");
    const activeAgents = agents.filter((u) => u.active === true).length;
    // Each existing car's status as the app shows it (shared currentRental +
    // displayStatus): rented = Actif, Échéance or Retard.
    const rentedVehicles = useMemo(() => {
        const byVehicle = rentalsByVehicle(rentals.items);
        return vehicles.items.filter((v) => isRented(vehicleStatus(byVehicle.get(v.id)))).length;
    }, [rentals.items, vehicles.items]);

    const late = useMemo(
        () =>
            rentals.items
                .filter(needsAttention)
                .sort((a, b) => seconds(a.dueDate) - seconds(b.dueDate))
                .slice(0, LIST_SIZE),
        [rentals.items]
    );
    const latestReports = useMemo(
        () => [...reports.items].sort((a, b) => seconds(b.createdAt) - seconds(a.createdAt)).slice(0, LIST_SIZE),
        [reports.items]
    );

    const error = rentals.error ?? vehicles.error ?? users.error ?? reports.error;

    return (
        <>
            <PageHeader title={t.nav.overview} subtitle={t.overview.subtitle} />
            {error ? <Notice tone="error">{error}</Notice> : null}

            <section className="stats" aria-label={t.overview.keyFigures}>
                <Stat
                    to="/locations?statut=Overdue"
                    label={t.overview.overdue}
                    Icon={IconRental}
                    value={overdue}
                    loading={rentals.loading}
                    foot={unmarked > 0 ? t.overview.otherPastDue(unmarked) : t.overview.markedOverdue(t.status.Overdue)}
                />
                <Stat
                    to="/signalements"
                    label={t.nav.reports}
                    Icon={IconFlag}
                    value={reports.items.length}
                    loading={reports.loading}
                    foot={t.overview.reportsFoot}
                />
                <Stat
                    to="/agents"
                    label={t.nav.agents}
                    Icon={IconUsers}
                    value={agents.length}
                    loading={users.loading}
                    foot={t.overview.agentsFoot(activeAgents, agents.length)}
                />
                <Stat
                    to="/vehicules"
                    label={t.nav.vehicles}
                    Icon={IconCar}
                    value={vehicles.items.length}
                    loading={vehicles.loading || rentals.loading}
                    foot={t.overview.rentedFoot(rentedVehicles)}
                />
            </section>

            <div className="panels">
                <section className="panel" aria-labelledby="late-title">
                    <div className="panel-head">
                        <h2 id="late-title">{t.overview.lateTitle}</h2>
                        <Link to="/locations">
                            {t.nav.rentals} <IconChevronRight size={14} />
                        </Link>
                    </div>
                    {rentals.loading ? (
                        <p className="rows-empty">{t.common.loading}</p>
                    ) : late.length === 0 ? (
                        <p className="rows-empty">{t.overview.noLate}</p>
                    ) : (
                        <ul className="rows">
                            {late.map((r) => {
                                const v = vehicleById.get(r.vehicleId);
                                return (
                                    <li key={r.id} className="row">
                                        <div className="row-main">
                                            <div className="row-title">
                                                <Link className="plate" to={`/locations?id=${r.id}`}>
                                                    {v?.plate ? plateForDisplay(v.plate) : r.plateKey || t.common.deletedVehicle}
                                                </Link>
                                            </div>
                                            <div className="row-sub">
                                                {r.clientName || "—"} · {t.overview.dueOn(formatDate(r.dueDate))}
                                            </div>
                                        </div>
                                        <StatusBadge status={r.status} />
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="panel" aria-labelledby="reports-title">
                    <div className="panel-head">
                        <h2 id="reports-title">{t.overview.latestReports}</h2>
                        <Link to="/signalements">
                            {t.nav.reports} <IconChevronRight size={14} />
                        </Link>
                    </div>
                    {reports.loading ? (
                        <p className="rows-empty">{t.common.loading}</p>
                    ) : latestReports.length === 0 ? (
                        <p className="rows-empty">{t.overview.noOpenReports}</p>
                    ) : (
                        <ul className="rows">
                            {latestReports.map((r) => {
                                const agent = userById.get(r.agentUid);
                                const vehicle = r.vehicleId ? vehicleById.get(r.vehicleId) : undefined;
                                return (
                                    <li key={r.id} className="row">
                                        <div className="row-main">
                                            <div className="row-title">
                                                <span className="plate">{r.plate ? plateForDisplay(r.plate) : vehicle ? vehicleKey(vehicle) : "—"}</span>
                                            </div>
                                            <div className="row-sub">
                                                {(agent && fullName(agent)) || r.agentEmail || t.overview.unknownAgent}
                                                {r.note ? ` · ${r.note}` : ""}
                                            </div>
                                        </div>
                                        <span className="row-sub nowrap">{formatDateTime(r.createdAt)}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

function Stat({
    to,
    label,
    Icon,
    value,
    loading,
    foot,
}: {
    to: string;
    label: string;
    Icon: ComponentType<{ size?: number }>;
    value: number;
    loading: boolean;
    foot: string;
}) {
    const { t } = useI18n();
    return (
        <Link to={to} className="stat">
            <span className="stat-head">
                {label}
                <Icon size={16} />
            </span>
            <CountUpNumber value={value} loading={loading} />
            <span className="stat-foot">{loading ? t.common.loading : foot}</span>
        </Link>
    );
}
