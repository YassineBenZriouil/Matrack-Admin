import { type FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { normalizePlate, plateForDisplay, STATUS_LABELS } from "@shared/model";
import { IconTrash } from "../components/icons";
import { Field, Modal, Notice, PageHeader, SearchField, StatusBadge, TableState, useConfirm } from "../components/ui";
import { errorMessage } from "../lib/errors";
import { count, quote } from "../lib/text";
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
function vehicleLabel(v: VehicleDoc, spoken = false): string {
    const name = [v.brand, v.model].filter(Boolean).join(" ");
    const plate = !v.plate ? "sans plaque" : spoken ? v.plate : plateForDisplay(v.plate);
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
            .sort((a, b) => vehicleKey(a).localeCompare(vehicleKey(b), "fr"));
    }, [vehicles.items, search, onlyId]);

    const remove = async (v: VehicleDoc) => {
        const own = byVehicle.get(v.id) ?? [];
        const current = vehicleStatus(own);
        const rented = isRented(current)
            ? `Il est en location (${STATUS_LABELS[current.status] ?? current.status}, ${current.rental?.clientName || "client sans nom"}). `
            : "";
        const kept =
            own.length === 0
                ? ""
                : own.length === 1
                  ? `Sa location reste dans Locations, sous ${quote("Véhicule supprimé")}. `
                  : `Ses ${own.length} locations restent dans Locations, sous ${quote("Véhicule supprimé")}. `;
        const ok = await confirm({
            title: "Supprimer le véhicule",
            body: `Supprimer le véhicule ${vehicleLabel(v)} ?`,
            detail: `${rented}${kept}Les agents ne le trouveront plus en scannant sa plaque. Cette action est définitive.`,
            action: "Supprimer",
            danger: true,
        });
        if (!ok) return;
        setMessage(null);
        try {
            await deleteVehicle(v.id);
            setMessage({ tone: "ok", text: `Véhicule ${vehicleLabel(v)} supprimé.` });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        }
    };

    const maintain = async () => {
        const ok = await confirm({
            title: "Mettre à jour les clés de plaque",
            body: `Ajouter les clés de recherche à ${count(stale.staleVehicles.length, "véhicule", "véhicules")} et ${count(stale.staleRentals.length, "location", "locations")} ?`,
            detail: "Les agents pourront alors trouver ces véhicules en scannant leur plaque. Les autres champs ne changent pas.",
            action: "Mettre à jour",
        });
        if (!ok) return;
        setMaintaining(true);
        setMessage(null);
        try {
            const done = await backfillPlateKeys(vehicles.items, rentals.items);
            setMessage({
                tone: "ok",
                text: `Clés mises à jour : ${count(done.vehicles, "véhicule", "véhicules")}, ${count(done.rentals, "location", "locations")}.`,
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
                title="Véhicules"
                subtitle={vehicles.loading ? "Chargement…" : `${count(vehicles.items.length, "véhicule", "véhicules")} dans la flotte.`}
                actions={
                    <>
                        {/* Maintenance: shown only while some old documents miss their keys. */}
                        {staleCount > 0 && !loading ? (
                            <button
                                type="button"
                                className="button"
                                disabled={maintaining}
                                title="Ajoute plateKey et plateDigits aux anciennes fiches qui n'ont que la plaque."
                                onClick={() => void maintain()}
                            >
                                {maintaining ? "Mise à jour…" : `Mettre à jour les clés de plaque (${staleCount})`}
                            </button>
                        ) : null}
                        <button type="button" className="button primary" onClick={() => setEditing("new")}>
                            Nouveau véhicule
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
                <SearchField value={search} onChange={setSearch} placeholder="Rechercher une plaque, une marque…" />
                {onlyId ? (
                    <button type="button" className="button small" onClick={() => setParams({})}>
                        Afficher tous les véhicules
                    </button>
                ) : null}
            </div>

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Plaque</th>
                            <th scope="col">Statut</th>
                            <th scope="col">Véhicule</th>
                            <th scope="col">Couleur</th>
                            <th scope="col">Année</th>
                            <th scope="col" className="actions-col">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((v) => {
                            const { status } = vehicleStatus(byVehicle.get(v.id));
                            const label = vehicleLabel(v, true);
                            return (
                                <tr key={v.id}>
                                    <td>
                                        <span className="plate">{v.plate ? plateForDisplay(v.plate) : "—"}</span>
                                        {!v.plateKey ? <div className="small muted">Clé de recherche manquante</div> : null}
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
                                                Locations
                                            </Link>
                                            <button type="button" className="button small" onClick={() => setEditing(v)}>
                                                Modifier
                                            </button>
                                            <button
                                                type="button"
                                                className="button small icon"
                                                aria-label={`Supprimer le véhicule ${label}`}
                                                title="Supprimer le véhicule"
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
                            ? "Aucun véhicule ne correspond à cette recherche."
                            : `Aucun véhicule pour l'instant. Ajoutez le premier avec ${quote("Nouveau véhicule")}.`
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

    const key = normalizePlate(plate);
    const duplicates = key
        ? vehicles.filter((v) => v.id !== vehicle?.id && vehicleKey(v) === key)
        : [];

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!key) {
            setError("Saisissez une plaque contenant au moins une lettre ou un chiffre.");
            return;
        }
        let yearValue: number | null = null;
        if (year.trim()) {
            yearValue = Number(year);
            if (!Number.isInteger(yearValue) || yearValue < 1950 || yearValue > 2100) {
                setError("Année invalide : saisissez une année entre 1950 et 2100.");
                return;
            }
        }
        // A duplicate plate is shown above the buttons, and the save button
        // then reads "Enregistrer quand même": that is the confirmation.
        const input: VehicleInput = { plate, brand, model, color, year: yearValue, notes };
        setBusy(true);
        try {
            await saveVehicle(vehicle?.id ?? null, input, rentals);
            const shown = plateForDisplay(plate.trim());
            onSaved(vehicle ? `Véhicule ${shown} mis à jour.` : `Véhicule ${shown} ajouté.`);
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <Modal
            title={
                !vehicle ? "Nouveau véhicule" : vehicle.plate ? `Modifier ${plateForDisplay(vehicle.plate)}` : "Modifier le véhicule"
            }
            onClose={onClose}
        >
            <form onSubmit={submit} className="stack">
                {error ? <Notice tone="error">{error}</Notice> : null}
                <Field
                    label="Plaque"
                    hint={key ? <>Clé de recherche : <code>{key}</code></> : "Telle qu'elle est écrite, ex. 12345-ب-6"}
                >
                    <input className="plate-input" value={plate} onChange={(e) => setPlate(e.target.value)} required />
                </Field>
                {duplicates.length > 0 ? (
                    <Notice tone="warn">
                        Un autre véhicule a déjà cette plaque :{" "}
                        {duplicates.map((d) => vehicleLabel(d)).join(" ; ")}. Les agents risquent de tomber sur
                        l'un ou l'autre.
                    </Notice>
                ) : null}
                <div className="grid-2">
                    <Field label="Marque">
                        <input value={brand} onChange={(e) => setBrand(e.target.value)} />
                    </Field>
                    <Field label="Modèle">
                        <input value={model} onChange={(e) => setModel(e.target.value)} />
                    </Field>
                    <Field label="Couleur">
                        <input value={color} onChange={(e) => setColor(e.target.value)} />
                    </Field>
                    <Field label="Année">
                        <input inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} />
                    </Field>
                </div>
                <Field label="Notes">
                    <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <div className="form-actions">
                    <button type="button" className="button" onClick={onClose}>
                        Annuler
                    </button>
                    <button type="submit" className="button primary" disabled={busy}>
                        {busy ? "Enregistrement…" : duplicates.length > 0 ? "Enregistrer quand même" : "Enregistrer"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
