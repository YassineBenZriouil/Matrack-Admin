import { type FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { normalizePlate, plateForDisplay } from "@shared/model";
import { IconTrash } from "../components/icons";
import { Field, Modal, Notice, PageHeader, SearchField, StatusBadge, TableState, useConfirm } from "../components/ui";
import { errorMessage } from "../lib/errors";
import { type AdminDict, useI18n } from "../i18n/admin";
import {
    backfillPlateKeys,
    deleteVehicle,
    isRented,
    openReportsQuery,
    type RentalDoc,
    rentalsByVehicle,
    rentalsQuery,
    type ReportDoc,
    saveVehicle,
    staleKeys,
    useLive,
    vehicleKey,
    type VehicleDoc,
    type VehicleInput,
    vehiclesQuery,
    vehicleStatus,
} from "../lib/data";

/**
 * "12345-ب-6 (Dacia Logan)", for sentences. On screen the plate goes through
 * plateForDisplay; an accessible name (`spoken`) keeps the plain text.
 */
function vehicleLabel(t: AdminDict, v: VehicleDoc, spoken = false): string {
    const name = [v.brand, v.model].filter(Boolean).join(" ");
    const plate = !v.plate ? t.vehicles.noPlate : spoken ? v.plate : plateForDisplay(v.plate);
    return name ? `${plate} (${name})` : plate;
}

export function Vehicles() {
    const vehicles = useLive<VehicleDoc>(vehiclesQuery);
    const rentals = useLive<RentalDoc>(rentalsQuery);
    const openReports = useLive<ReportDoc>(openReportsQuery);
    const [params, setParams] = useSearchParams();
    const onlyId = params.get("id");
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState<VehicleDoc | "new" | null>(null);
    const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
    const [maintaining, setMaintaining] = useState(false);
    const [confirmDialog, confirm] = useConfirm();
    const { t, lang } = useI18n();

    const byVehicle = useMemo(() => rentalsByVehicle(rentals.items), [rentals.items]);

    // Open reports point at a vehicle by id or, like the mobile app checks
    // them, by plate key: match either.
    const reported = useMemo(() => {
        const ids = new Set<string>();
        const keys = new Set<string>();
        for (const r of openReports.items) {
            if (r.vehicleId) ids.add(r.vehicleId);
            if (r.plateKey) keys.add(r.plateKey);
        }
        return (v: VehicleDoc) => ids.has(v.id) || keys.has(vehicleKey(v));
    }, [openReports.items]);

    const stale = useMemo(
        () => staleKeys(vehicles.items, rentals.items),
        [vehicles.items, rentals.items]
    );
    const staleCount = stale.staleVehicles.length + stale.staleRentals.length;

    const shown = useMemo(() => {
        const key = normalizePlate(search);
        const text = search.trim().toLowerCase();
        return vehicles.items
            .filter((v) => (onlyId ? v.id === onlyId : true))
            .filter((v) => {
                if (!text) return true;
                if (key && vehicleKey(v).includes(key)) return true;
                return `${v.brand ?? ""} ${v.model ?? ""}`.toLowerCase().includes(text);
            })
            .sort((a, b) => vehicleKey(a).localeCompare(vehicleKey(b), lang));
    }, [vehicles.items, search, onlyId, lang]);

    const remove = async (v: VehicleDoc) => {
        const own = byVehicle.get(v.id) ?? [];
        const current = vehicleStatus(own);
        const rented = isRented(current)
            ? t.vehicles.rentedNow(
                  t.status[current.status] ?? current.status,
                  current.rental?.clientName || t.rentals.unnamedClient
              )
            : "";
        const kept =
            own.length === 0
                ? ""
                : own.length === 1
                  ? t.vehicles.keptOne
                  : t.vehicles.keptMany(own.length);
        const ok = await confirm({
            title: t.vehicles.deleteTitle,
            body: t.vehicles.deleteBody(vehicleLabel(t, v)),
            detail: `${rented}${kept}${t.vehicles.deleteDetail}`,
            action: t.common.delete,
            danger: true,
        });
        if (!ok) return;
        setMessage(null);
        try {
            await deleteVehicle(v.id);
            setMessage({ tone: "ok", text: t.vehicles.deleted(vehicleLabel(t, v)) });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        }
    };

    const maintain = async () => {
        const ok = await confirm({
            title: t.vehicles.keysTitle,
            body: t.vehicles.keysBody(stale.staleVehicles.length, stale.staleRentals.length),
            detail: t.vehicles.keysDetail,
            action: t.vehicles.keysAction,
        });
        if (!ok) return;
        setMaintaining(true);
        setMessage(null);
        try {
            const done = await backfillPlateKeys(vehicles.items, rentals.items);
            setMessage({
                tone: "ok",
                text: t.vehicles.keysDone(done.vehicles, done.rentals),
            });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        } finally {
            setMaintaining(false);
        }
    };

    const loading = vehicles.loading || rentals.loading;

    return (
        <>
            <PageHeader
                title={t.nav.vehicles}
                subtitle={vehicles.loading ? t.common.loading : t.vehicles.inFleet(vehicles.items.length)}
                actions={
                    <>
                        {/* Maintenance: shown only while some old documents miss their keys. */}
                        {staleCount > 0 && !loading ? (
                            <button
                                type="button"
                                className="button"
                                disabled={maintaining}
                                title={t.vehicles.keysButtonTitle}
                                onClick={() => void maintain()}
                            >
                                {maintaining ? t.vehicles.updating : t.vehicles.keysButton(staleCount)}
                            </button>
                        ) : null}
                        <button type="button" className="button primary" onClick={() => setEditing("new")}>
                            {t.vehicles.newVehicle}
                        </button>
                    </>
                }
            />

            {message ? (
                <Notice tone={message.tone} onClose={() => setMessage(null)}>
                    {message.text}
                </Notice>
            ) : null}

            <div className="toolbar">
                <SearchField value={search} onChange={setSearch} placeholder={t.vehicles.search} />
                {onlyId ? (
                    <button type="button" className="button small" onClick={() => setParams({})}>
                        {t.vehicles.showAll}
                    </button>
                ) : null}
            </div>

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">{t.common.plate}</th>
                            <th scope="col">{t.common.status}</th>
                            <th scope="col">{t.vehicles.vehicle}</th>
                            <th scope="col">{t.vehicles.color}</th>
                            <th scope="col">{t.vehicles.year}</th>
                            <th scope="col" className="actions-col">
                                {t.common.actions}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((v) => {
                            const { status } = vehicleStatus(byVehicle.get(v.id));
                            const label = vehicleLabel(t, v, true);
                            return (
                                <tr key={v.id}>
                                    <td>
                                        <span className="plate">{v.plate ? plateForDisplay(v.plate) : "—"}</span>
                                        {!v.plateKey ? <div className="small muted">{t.vehicles.missingKey}</div> : null}
                                    </td>
                                    <td>
                                        <div className="badges">
                                            <StatusBadge status={status} />
                                            {reported(v) ? <StatusBadge status="Reported" /> : null}
                                        </div>
                                    </td>
                                    <td>{[v.brand, v.model].filter(Boolean).join(" ") || "—"}</td>
                                    <td>{v.color || "—"}</td>
                                    <td>{v.year ?? "—"}</td>
                                    <td className="actions-col">
                                        <div className="row-actions">
                                            <Link className="button small" to={`/locations?vehicule=${v.id}`}>
                                                {t.nav.rentals}
                                            </Link>
                                            <button type="button" className="button small" onClick={() => setEditing(v)}>
                                                {t.common.edit}
                                            </button>
                                            <button
                                                type="button"
                                                className="button small icon"
                                                aria-label={t.vehicles.deleteAria(label)}
                                                title={t.vehicles.deleteTitle}
                                                onClick={() => void remove(v)}
                                            >
                                                <IconTrash size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <TableState
                    loading={loading}
                    error={vehicles.error ?? rentals.error}
                    empty={shown.length === 0}
                    emptyText={
                        search || onlyId
                            ? t.vehicles.emptySearch
                            : t.vehicles.emptyNone
                    }
                />
            </div>

            {editing ? (
                <VehicleForm
                    vehicle={editing === "new" ? null : editing}
                    vehicles={vehicles.items}
                    rentals={rentals.items}
                    onClose={() => setEditing(null)}
                    onSaved={(text) => {
                        setEditing(null);
                        setMessage({ tone: "ok", text });
                    }}
                />
            ) : null}
            {confirmDialog}
        </>
    );
}

function VehicleForm({
    vehicle,
    vehicles,
    rentals,
    onClose,
    onSaved,
}: {
    vehicle: VehicleDoc | null;
    vehicles: VehicleDoc[];
    rentals: RentalDoc[];
    onClose: () => void;
    onSaved: (message: string) => void;
}) {
    const [plate, setPlate] = useState(vehicle?.plate ?? "");
    const [brand, setBrand] = useState(vehicle?.brand ?? "");
    const [model, setModel] = useState(vehicle?.model ?? "");
    const [color, setColor] = useState(vehicle?.color ?? "");
    const [year, setYear] = useState(vehicle?.year != null ? String(vehicle.year) : "");
    const [notes, setNotes] = useState(vehicle?.notes ?? "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useI18n();

    const key = normalizePlate(plate);
    const duplicates = key
        ? vehicles.filter((v) => v.id !== vehicle?.id && vehicleKey(v) === key)
        : [];

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!key) {
            setError(t.vehicles.needPlate);
            return;
        }
        let yearValue: number | null = null;
        if (year.trim()) {
            yearValue = Number(year);
            if (!Number.isInteger(yearValue) || yearValue < 1950 || yearValue > 2100) {
                setError(t.vehicles.badYear);
                return;
            }
        }
        // A duplicate plate is shown above the buttons, and the save button
        // then reads "Save anyway": that is the confirmation.
        const input: VehicleInput = { plate, brand, model, color, year: yearValue, notes };
        setBusy(true);
        try {
            await saveVehicle(vehicle?.id ?? null, input, rentals);
            const shown = plateForDisplay(plate.trim());
            onSaved(vehicle ? t.vehicles.updated(shown) : t.vehicles.added(shown));
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <Modal
            title={
                !vehicle
                    ? t.vehicles.newVehicle
                    : vehicle.plate
                      ? t.vehicles.editPlate(plateForDisplay(vehicle.plate))
                      : t.vehicles.editTitle
            }
            onClose={onClose}
        >
            <form onSubmit={submit} className="stack">
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Field
                    label={t.common.plate}
                    hint={key ? <>{t.vehicles.keyHint}<code>{key}</code></> : t.vehicles.plateHint}
                >
                    <input className="plate-input" value={plate} onChange={(e) => setPlate(e.target.value)} required />
                </Field>
                {duplicates.length > 0 ? (
                    <Notice tone="warn">
                        {t.vehicles.duplicate(duplicates.map((d) => vehicleLabel(t, d)))}
                    </Notice>
                ) : null}
                <div className="grid-2">
                    <Field label={t.vehicles.brand}>
                        <input value={brand} onChange={(e) => setBrand(e.target.value)} />
                    </Field>
                    <Field label={t.vehicles.model}>
                        <input value={model} onChange={(e) => setModel(e.target.value)} />
                    </Field>
                    <Field label={t.vehicles.color}>
                        <input value={color} onChange={(e) => setColor(e.target.value)} />
                    </Field>
                    <Field label={t.vehicles.year}>
                        <input inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} />
                    </Field>
                </div>
                <Field label={t.common.notes}>
                    <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <div className="form-actions">
                    <button type="button" className="button" onClick={onClose}>
                        {t.common.cancel}
                    </button>
                    <button type="submit" className="button primary" disabled={busy}>
                        {busy ? t.common.saving : duplicates.length > 0 ? t.common.saveAnyway : t.common.save}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
