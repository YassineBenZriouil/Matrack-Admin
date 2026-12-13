import { type FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { normalizePlate, plateForDisplay, RENTAL_STATUSES, type RentalStatus, STATUS_LABELS, STATUS_TONES } from "@shared/model";
import { IconAlert, IconTrash } from "../components/icons";
import { Field, Modal, Notice, PageHeader, SearchField, TableState, Tabs, useConfirm } from "../components/ui";
import { formatDate, fromInputDate, isBeforeToday, toInputDate } from "../lib/dates";
import { errorMessage } from "../lib/errors";
import { quote } from "../lib/text";
import {
    deleteRental,
    type RentalDoc,
    rentalsByVehicle,
    rentalsQuery,
    saveRental,
    setRentalStatus,
    useLive,
    vehicleKey,
    type VehicleDoc,
    vehiclesQuery,
    vehicleStatus,
} from "../lib/data";

type Filter = "open" | "all" | RentalStatus;

/** Due date passed but the admin has not marked it Overdue (or Returned). */
function looksLate(r: RentalDoc): boolean {
    return r.status !== "Overdue" && r.status !== "Returned" && isBeforeToday(r.dueDate);
}

function sortRentals(a: RentalDoc, b: RentalDoc): number {
    const aDone = a.status === "Returned" ? 1 : 0;
    const bDone = b.status === "Returned" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    const ad = a.dueDate?.seconds ?? 0;
    const bd = b.dueDate?.seconds ?? 0;
    // Open rentals: soonest due first. Returned: most recent first.
    return aDone ? bd - ad : ad - bd;
}

export function Rentals() {
    const rentals = useLive<RentalDoc>(rentalsQuery);
    const vehicles = useLive<VehicleDoc>(vehiclesQuery);
    const [params, setParams] = useSearchParams();
    const onlyId = params.get("id");
    const onlyVehicle = params.get("vehicule");
    const scoped = !!(onlyId || onlyVehicle);
    // ?statut=Overdue (from the overview) opens on that filter.
    const [filter, setFilter] = useState<Filter>(() => {
        const s = params.get("statut");
        return s && (RENTAL_STATUSES as readonly string[]).includes(s) ? (s as RentalStatus) : "open";
    });
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState<RentalDoc | "new" | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
    const [confirmDialog, confirm] = useConfirm();

    const vehicleById = useMemo(
        () => new Map(vehicles.items.map((v) => [v.id, v])),
        [vehicles.items]
    );
    const byVehicle = useMemo(() => rentalsByVehicle(rentals.items), [rentals.items]);

    const scopedRentals = useMemo(
        () =>
            rentals.items.filter((r) =>
                onlyId ? r.id === onlyId : onlyVehicle ? r.vehicleId === onlyVehicle : true
            ),
        [rentals.items, onlyId, onlyVehicle]
    );

    const effectiveFilter: Filter = scoped ? "all" : filter;
    const counts = useMemo(() => {
        const c: Record<Filter, number> = { open: 0, all: 0, Active: 0, Due: 0, Overdue: 0, Returned: 0 };
        for (const r of scopedRentals) {
            c.all++;
            if (r.status in c) c[r.status]++;
            if (r.status !== "Returned") c.open++;
        }
        return c;
    }, [scopedRentals]);
    const lateCount = useMemo(() => rentals.items.filter(looksLate).length, [rentals.items]);

    const shown = useMemo(() => {
        const key = normalizePlate(search);
        const text = search.trim().toLowerCase();
        return scopedRentals
            .filter((r) =>
                effectiveFilter === "all"
                    ? true
                    : effectiveFilter === "open"
                      ? r.status !== "Returned"
                      : r.status === effectiveFilter
            )
            .filter((r) => {
                if (!text) return true;
                const v = vehicleById.get(r.vehicleId);
                const plateKey = r.plateKey || (v ? vehicleKey(v) : "");
                if (key && plateKey.includes(key)) return true;
                return [r.clientName, r.clientPhone, r.clientDocument]
                    .filter(Boolean)
                    .some((s) => s!.toLowerCase().includes(text));
            })
            .sort(sortRentals);
    }, [scopedRentals, effectiveFilter, search, vehicleById]);

    const changeStatus = async (r: RentalDoc, status: RentalStatus) => {
        setBusyId(r.id);
        setMessage(null);
        try {
            await setRentalStatus(r, status);
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (r: RentalDoc) => {
        const v = vehicleById.get(r.vehicleId);
        // What the app will show for the car once this rental is gone.
        const own = byVehicle.get(r.vehicleId) ?? [];
        const before = vehicleStatus(own).status;
        const after = vehicleStatus(own.filter((x) => x.id !== r.id)).status;
        const change =
            v && before !== after
                ? `Dans l'application, ce véhicule passera de ${quote(STATUS_LABELS[before] ?? before)} à ${quote(STATUS_LABELS[after] ?? after)}. `
                : "";
        const ok = await confirm({
            title: "Supprimer la location",
            body: `Supprimer la location de ${r.clientName || "ce client"}${v?.plate ? ` (${plateForDisplay(v.plate)})` : ""} ?`,
            detail: `${change}Cette action est définitive.`,
            action: "Supprimer",
            danger: true,
        });
        if (!ok) return;
        setMessage(null);
        try {
            await deleteRental(r.id);
            setMessage({ tone: "ok", text: "Location supprimée." });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        }
    };

    const scopeVehicle = onlyVehicle ? vehicleById.get(onlyVehicle) : null;

    return (
        <>
            <PageHeader
                title="Locations"
                subtitle={
                    lateCount === 1
                        ? `1 location a dépassé son échéance sans être marquée ${quote(STATUS_LABELS.Overdue)}.`
                        : lateCount > 1
                          ? `${lateCount} locations ont dépassé leur échéance sans être marquées ${quote(STATUS_LABELS.Overdue)}.`
                          : "Le statut de chaque location se règle à la main."
                }
                actions={
                    <button type="button" className="button primary" onClick={() => setEditing("new")}>
                        Nouvelle location
                    </button>
                }
            />

            {message ? (
                <Notice tone={message.tone} onClose={() => setMessage(null)}>
                    {message.text}
                </Notice>
            ) : null}

            {scoped ? (
                <div className="toolbar">
                    <span className="toolbar-note">
                        {onlyId
                            ? "Une seule location affichée."
                            : `Locations du véhicule ${scopeVehicle?.plate ? plateForDisplay(scopeVehicle.plate) : "supprimé"}.`}
                    </span>
                    <button type="button" className="button small" onClick={() => setParams({})}>
                        Afficher toutes les locations
                    </button>
                </div>
            ) : (
                <Tabs
                    label="Filtrer les locations par statut"
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { key: "open", label: "En cours", count: counts.open },
                        ...RENTAL_STATUSES.map((s) => ({ key: s, label: STATUS_LABELS[s], count: counts[s] })),
                        { key: "all", label: "Toutes", count: counts.all },
                    ]}
                />
            )}

            <div className="toolbar">
                <SearchField value={search} onChange={setSearch} placeholder="Rechercher une plaque ou un client…" />
            </div>

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Plaque</th>
                            <th scope="col">Client</th>
                            <th scope="col">Début</th>
                            <th scope="col">Échéance</th>
                            <th scope="col">Statut</th>
                            <th scope="col" className="actions-col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((r) => {
                            const v = vehicleById.get(r.vehicleId);
                            const late = looksLate(r);
                            const busy = busyId === r.id;
                            return (
                                <tr key={r.id} className={late ? "row-late" : r.status === "Returned" ? "row-muted" : ""}>
                                    <td>
                                        {v ? (
                                            <Link className="plate" to={`/vehicules?id=${v.id}`}>
                                                {plateForDisplay(v.plate)}
                                            </Link>
                                        ) : (
                                            <span className="muted">Véhicule supprimé</span>
                                        )}
                                        {v && (v.brand || v.model) ? (
                                            <div className="small muted">{[v.brand, v.model].filter(Boolean).join(" ")}</div>
                                        ) : null}
                                    </td>
                                    <td>
                                        {r.clientName || "—"}
                                        {r.clientPhone ? <div className="small muted">{r.clientPhone}</div> : null}
                                        {r.clientDocument ? <div className="small muted">Pièce : {r.clientDocument}</div> : null}
                                    </td>
                                    <td>{formatDate(r.startDate)}</td>
                                    <td>
                                        {formatDate(r.dueDate)}
                                        {late ? (
                                            <div className="late-hint">
                                                <IconAlert size={12} /> Échéance dépassée
                                            </div>
                                        ) : null}
                                        {r.status === "Returned" && r.returnedAt ? (
                                            <div className="small muted">Rendu le {formatDate(r.returnedAt)}</div>
                                        ) : null}
                                    </td>
                                    <td>
                                        <select
                                            className={`status-select tone-${STATUS_TONES[r.status] ?? "neutral"}`}
                                            value={r.status}
                                            disabled={busy}
                                            aria-label="Statut"
                                            onChange={(e) => void changeStatus(r, e.target.value as RentalStatus)}
                                        >
                                            {!RENTAL_STATUSES.includes(r.status) ? (
                                                <option value={r.status ?? ""} disabled>
                                                    {r.status ? `${r.status} (inconnu)` : "Sans statut"}
                                                </option>
                                            ) : null}
                                            {RENTAL_STATUSES.map((s) => (
                                                <option key={s} value={s}>
                                                    {STATUS_LABELS[s]}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="actions-col">
                                        <div className="row-actions">
                                            {r.status !== "Returned" ? (
                                                <button
                                                    type="button"
                                                    className="button small"
                                                    disabled={busy}
                                                    onClick={() => void changeStatus(r, "Returned")}
                                                >
                                                    Marquer rendu
                                                </button>
                                            ) : null}
                                            <button type="button" className="button small" onClick={() => setEditing(r)}>
                                                Modifier
                                            </button>
                                            <button
                                                type="button"
                                                className="button small icon"
                                                aria-label={`Supprimer la location de ${r.clientName || "ce client"}`}
                                                title="Supprimer la location"
                                                onClick={() => void remove(r)}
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
                    loading={rentals.loading || vehicles.loading}
                    error={rentals.error ?? vehicles.error}
                    empty={shown.length === 0}
                    emptyText={
                        search
                            ? "Aucune location ne correspond à cette recherche."
                            : scoped || effectiveFilter !== "all"
                              ? "Aucune location dans cette vue."
                              : `Aucune location pour l'instant. Créez la première avec ${quote("Nouvelle location")}.`
                    }
                />
            </div>

            {editing ? (
                <RentalForm
                    rental={editing === "new" ? null : editing}
                    defaultVehicleId={onlyVehicle}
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

function RentalForm({
    rental,
    defaultVehicleId,
    vehicles,
    rentals,
    onClose,
    onSaved,
}: {
    rental: RentalDoc | null;
    defaultVehicleId: string | null;
    vehicles: VehicleDoc[];
    rentals: RentalDoc[];
    onClose: () => void;
    onSaved: (message: string) => void;
}) {
    const [vehicleId, setVehicleId] = useState(rental?.vehicleId ?? defaultVehicleId ?? "");
    const [clientName, setClientName] = useState(rental?.clientName ?? "");
    const [clientPhone, setClientPhone] = useState(rental?.clientPhone ?? "");
    const [clientDocument, setClientDocument] = useState(rental?.clientDocument ?? "");
    const [start, setStart] = useState(rental ? toInputDate(rental.startDate) : toInputDate(new Date()));
    const [due, setDue] = useState(rental ? toInputDate(rental.dueDate) : "");
    const [status, setStatus] = useState<RentalStatus>(
        rental && RENTAL_STATUSES.includes(rental.status) ? rental.status : "Active"
    );
    const [notes, setNotes] = useState(rental?.notes ?? "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sortedVehicles = useMemo(
        () => [...vehicles].sort((a, b) => vehicleKey(a).localeCompare(vehicleKey(b), "fr")),
        [vehicles]
    );
    const byVehicle = useMemo(() => rentalsByVehicle(rentals), [rentals]);

    const conflicts =
        vehicleId && status !== "Returned"
            ? rentals.filter((r) => r.vehicleId === vehicleId && r.id !== rental?.id && r.status !== "Returned")
            : [];

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        const vehicle = vehicles.find((v) => v.id === vehicleId);
        if (!vehicle) {
            setError("Choisissez un véhicule.");
            return;
        }
        const plateKey = vehicleKey(vehicle);
        if (!plateKey) {
            setError("Ce véhicule n'a pas de plaque valide. Corrigez-le d'abord.");
            return;
        }
        const startDate = fromInputDate(start);
        const dueDate = fromInputDate(due);
        if (!startDate || !dueDate) {
            setError("Indiquez la date de début et la date d'échéance.");
            return;
        }
        if (dueDate.seconds < startDate.seconds) {
            setError("L'échéance ne peut pas précéder le début.");
            return;
        }
        // An open rental already on this car is shown above the buttons, and
        // the save button then reads "Enregistrer quand même".
        setBusy(true);
        try {
            await saveRental(rental, {
                vehicleId,
                plateKey,
                clientName,
                clientPhone,
                clientDocument,
                startDate,
                dueDate,
                status,
                notes,
            });
            onSaved(rental ? "Location mise à jour." : `Location créée pour ${plateForDisplay(vehicle.plate)}.`);
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <Modal title={rental ? "Modifier la location" : "Nouvelle location"} onClose={onClose}>
            <form onSubmit={submit} className="stack">
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Field label="Véhicule">
                    <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required>
                        <option value="">Choisir un véhicule…</option>
                        {sortedVehicles.map((v) => {
                            // The status the app shows for the car: Libre and Rendu are free.
                            const { status } = vehicleStatus(byVehicle.get(v.id));
                            return (
                                <option key={v.id} value={v.id}>
                                    {[v.plate ? plateForDisplay(v.plate) : "", v.brand, v.model].filter(Boolean).join(" · ")}
                                    {` (${STATUS_LABELS[status] ?? status})`}
                                </option>
                            );
                        })}
                    </select>
                </Field>
                {conflicts.length > 0 ? (
                    <Notice tone="warn">
                        Ce véhicule a déjà {conflicts.length === 1 ? "une location non rendue" : `${conflicts.length} locations non rendues`}{" "}
                        ({conflicts.map((c) => c.clientName || "client sans nom").join(", ")}). Il ne devrait y en avoir
                        qu'une : marquez-la rendue d'abord, ou enregistrez quand même.
                    </Notice>
                ) : null}
                <Field label="Client">
                    <input value={clientName} onChange={(e) => setClientName(e.target.value)} required />
                </Field>
                <div className="grid-2">
                    <Field label="Téléphone">
                        <input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
                    </Field>
                    <Field label="N° de pièce d'identité">
                        <input value={clientDocument} onChange={(e) => setClientDocument(e.target.value)} />
                    </Field>
                    <Field label="Début">
                        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} required />
                    </Field>
                    <Field label="Échéance">
                        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} required />
                    </Field>
                </div>
                <Field label="Statut" hint="Réglé à la main : il n'est jamais calculé automatiquement.">
                    <select value={status} onChange={(e) => setStatus(e.target.value as RentalStatus)}>
                        {RENTAL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {STATUS_LABELS[s]}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Notes">
                    <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <div className="form-actions">
                    <button type="button" className="button" onClick={onClose}>
                        Annuler
                    </button>
                    <button type="submit" className="button primary" disabled={busy}>
                        {busy ? "Enregistrement…" : conflicts.length > 0 ? "Enregistrer quand même" : "Enregistrer"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
