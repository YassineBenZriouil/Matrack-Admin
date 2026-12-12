import { type FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { normalizePlate, plateForDisplay } from "@shared/model";
import { Field, Modal, Notice, PageHeader, SearchField, StatusBadge, TableState } from "../components/ui";
import { errorMessage } from "../lib/errors";
import {
    backfillPlateKeys,
    deleteVehicle,
    openRentalOf,
    openReportsQuery,
    type RentalDoc,
    rentalsQuery,
    type ReportDoc,
    saveVehicle,
    staleKeys,
    useLive,
    vehicleKey,
    type VehicleDoc,
    type VehicleInput,
    vehiclesQuery,
} from "../lib/data";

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
        const count = rentals.items.filter((r) => r.vehicleId === v.id).length;
        const open = openRentalOf(v.id, rentals.items);
        const warning = open
            ? `\n\nAttention : ce véhicule a une location en cours (${open.clientName}).`
            : count > 0
              ? `\n\n${count} location(s) passée(s) resteront dans l'historique.`
              : "";
        if (!window.confirm(`Supprimer le véhicule ${plateForDisplay(v.plate)} ?${warning}`)) return;
        try {
            await deleteVehicle(v.id);
            setMessage({ tone: "ok", text: `Véhicule ${plateForDisplay(v.plate)} supprimé.` });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        }
    };

    const maintain = async () => {
        if (
            !window.confirm(
                `Ajouter les clés de recherche manquantes : ${stale.staleVehicles.length} véhicule(s) et ${stale.staleRentals.length} location(s) ?`
            )
        )
            return;
        setMaintaining(true);
        try {
            const done = await backfillPlateKeys(vehicles.items, rentals.items);
            setMessage({
                tone: "ok",
                text: `Clés mises à jour : ${done.vehicles} véhicule(s), ${done.rentals} location(s).`,
            });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        } finally {
            setMaintaining(false);
        }
    };

    return (
        <>
            <PageHeader
                title="Véhicules"
                subtitle={`${vehicles.items.length} véhicule(s) dans la flotte.`}
                actions={
                    <>
                        <button
                            type="button"
                            className="button"
                            disabled={staleCount === 0 || maintaining || vehicles.loading || rentals.loading}
                            title={
                                staleCount === 0
                                    ? "Toutes les clés de plaque sont à jour."
                                    : "Ajoute plateKey et plateDigits aux anciennes fiches qui n'ont que la plaque."
                            }
                            onClick={() => void maintain()}
                        >
                            {maintaining
                                ? "Mise à jour…"
                                : `Mettre à jour les clés de plaque${staleCount ? ` (${staleCount})` : ""}`}
                        </button>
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
                            <th scope="col">Véhicule</th>
                            <th scope="col">Couleur</th>
                            <th scope="col">Année</th>
                            <th scope="col">Statut</th>
                            <th scope="col" className="actions-col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((v) => {
                            const rental = openRentalOf(v.id, rentals.items);
                            return (
                                <tr key={v.id}>
                                    <td>
                                        <span className="plate">{v.plate ? plateForDisplay(v.plate) : "—"}</span>
                                        {!v.plateKey ? <div className="small muted">clé manquante</div> : null}
                                    </td>
                                    <td>{[v.brand, v.model].filter(Boolean).join(" ") || "—"}</td>
                                    <td>{v.color || "—"}</td>
                                    <td>{v.year ?? "—"}</td>
                                    <td>
                                        <div className="badges">
                                            <StatusBadge status={rental ? rental.status : "Available"} />
                                            {reported(v) ? <StatusBadge status="Reported" /> : null}
                                        </div>
                                    </td>
                                    <td className="actions-col">
                                        <div className="row-actions">
                                            <Link className="button small" to={`/locations?vehicule=${v.id}`}>
                                                Locations
                                            </Link>
                                            <button type="button" className="button small" onClick={() => setEditing(v)}>
                                                Modifier
                                            </button>
                                            <button type="button" className="button small danger" onClick={() => void remove(v)}>
                                                Supprimer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <TableState
                    loading={vehicles.loading}
                    error={vehicles.error ?? rentals.error}
                    empty={shown.length === 0}
                    emptyText={search || onlyId ? "Aucun véhicule ne correspond." : "Aucun véhicule. Ajoutez le premier."}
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
                setError("Année invalide.");
                return;
            }
        }
        if (
            duplicates.length > 0 &&
            !window.confirm(
                `Un autre véhicule a déjà cette plaque (${duplicates.map((d) => (d.plate ? plateForDisplay(d.plate) : "—")).join(", ")}). Enregistrer quand même ?`
            )
        )
            return;

        const input: VehicleInput = { plate, brand, model, color, year: yearValue, notes };
        setBusy(true);
        try {
            await saveVehicle(vehicle?.id ?? null, input, rentals);
            onSaved(vehicle ? `Véhicule ${plateForDisplay(plate.trim())} mis à jour.` : `Véhicule ${plateForDisplay(plate.trim())} ajouté.`);
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <Modal title={vehicle ? `Modifier ${plateForDisplay(vehicle.plate)}` : "Nouveau véhicule"} onClose={onClose}>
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
                        Cette plaque existe déjà : {duplicates.map((d) => [d.plate ? plateForDisplay(d.plate) : "", d.brand, d.model].filter(Boolean).join(" ")).join(" ; ")}.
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
                        {busy ? "Enregistrement…" : "Enregistrer"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
