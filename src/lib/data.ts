/**
 * Firestore reads and writes for the admin panel. Schema: shared/model.ts.
 * Every write runs as the signed-in admin (Firestore rules let admins write
 * everything). Old documents may miss fields, so reads are typed loosely.
 *
 * Demo mode (VITE_DEMO=1, see ./demo.ts): the live lists read in-memory
 * sample data and the writes change it; Firestore is never touched.
 */
import {
    addDoc,
    collection,
    deleteDoc,
    deleteField,
    doc,
    type DocumentReference,
    getDoc,
    getDocs,
    limit,
    onSnapshot,
    orderBy,
    query,
    type Query,
    runTransaction,
    serverTimestamp,
    setDoc,
    Timestamp,
    updateDoc,
    where,
    writeBatch,
    type WriteBatch,
} from "firebase/firestore";
import {
    createUserWithEmailAndPassword,
    deleteUser,
    sendPasswordResetEmail,
    signOut,
} from "firebase/auth";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import {
    currentRental,
    type DisplayStatus,
    displayStatus,
    MAX_PLATE_LENGTH,
    normalizePlate,
    plateFields,
    RENTAL_STATUSES,
    type Rental,
    type RentalStatus,
    type Report,
    type Role,
    type Scan,
    type UserProfile,
    type Vehicle,
} from "@shared/model";
import { DEMO, demoId, demoNow, demoState, type DemoState, demoSubscribe, demoWrite } from "./demo";
import { errorMessage } from "./errors";
import { auth, db, getSecondaryAuth } from "./firebase";

/* ----------------------------------------------------------------- types */

type Loose<T, K extends keyof T> = Omit<T, K> & { [P in K]?: T[P] | null };

/** Old vehicles only have `plate`; the rest may be missing. */
export type VehicleDoc = Loose<
    Vehicle,
    "plateKey" | "plateDigits" | "brand" | "model" | "color" | "createdAt" | "updatedAt"
>;
export type RentalDoc = Loose<
    Rental,
    "plateKey" | "startDate" | "dueDate" | "createdAt" | "updatedAt"
>;
/**
 * The doc id is the Auth uid; it is read into `id`, like the other docs.
 * Profiles written before `active` existed have no such field: they count as
 * inactive everywhere (the app and the rules only accept `active == true`).
 */
export type UserDoc = Omit<
    Loose<UserProfile, "firstName" | "lastName" | "createdAt" | "active">,
    "uid"
> & {
    id: string;
};
export type ReportDoc = Loose<Report, "createdAt" | "location">;
export type ScanDoc = Loose<Scan, "createdAt">;

/** The lookup key of a vehicle, also for old docs without plateKey. */
export function vehicleKey(v: Pick<VehicleDoc, "plate" | "plateKey">): string {
    return v.plateKey || normalizePlate(v.plate ?? "");
}

export function fullName(u: Pick<UserDoc, "firstName" | "lastName">): string {
    return [u.firstName, u.lastName].filter(Boolean).join(" ");
}

/** Rentals grouped by vehicle id. */
export function rentalsByVehicle(rentals: RentalDoc[]): Map<string, RentalDoc[]> {
    const byVehicle = new Map<string, RentalDoc[]>();
    for (const r of rentals) {
        const list = byVehicle.get(r.vehicleId);
        if (list) list.push(r);
        else byVehicle.set(r.vehicleId, [r]);
    }
    return byVehicle;
}

export type VehicleStatus = {
    /** The rental the app shows: the newest open one, else the newest returned one. */
    rental: RentalDoc | null;
    /** Its status; Available (Libre) when the car has never been rented. */
    status: DisplayStatus;
};

/**
 * A known vehicle's status exactly as the mobile app derives it, with the
 * shared currentRental and displayStatus: a car whose last rental was
 * returned shows Rendu, a car never rented shows Libre. Pass the vehicle's
 * own rentals (rentalsByVehicle).
 */
export function vehicleStatus(rentals: readonly RentalDoc[] | undefined): VehicleStatus {
    // currentRental's type wants a startDate on every rental. Old docs may
    // miss it, which it already handles at run time (sorted as the oldest).
    const rental = currentRental((rentals ?? []) as Array<RentalDoc & Pick<Rental, "startDate">>);
    return { rental, status: displayStatus(true, rental) };
}

/** The vehicle has a rental that is not Returned (Actif, Échéance, Retard). */
export function isRented({ rental }: VehicleStatus): boolean {
    return rental !== null && rental.status !== "Returned";
}

/* --------------------------------------------------------------- queries */

/**
 * What useLive subscribes to: a Firestore query, or in demo mode a selector
 * on the in-memory data. Build them once at module level (stable references).
 */
export type LiveSource = {
    readonly query: Query | null;
    readonly select: (s: DemoState) => readonly object[];
};

function source(build: () => Query, select: LiveSource["select"]): LiveSource {
    return { query: DEMO ? null : build(), select };
}

const newestFirst = (a: { createdAt?: { seconds: number } | null }, b: typeof a) =>
    (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0);

export const usersQuery = source(() => collection(db, "users"), (s) => s.users);
export const vehiclesQuery = source(() => collection(db, "vehicles"), (s) => s.vehicles);
export const rentalsQuery = source(() => collection(db, "rentals"), (s) => s.rentals);
export const reportsQuery = source(() => collection(db, "reports"), (s) => s.reports);
export const openReportsQuery = source(
    () => query(collection(db, "reports"), where("resolved", "==", false)),
    (s) => s.reports.filter((r) => !r.resolved)
);
export const latestScansQuery = source(
    () => query(collection(db, "scans"), orderBy("createdAt", "desc"), limit(300)),
    (s) => [...s.scans].sort(newestFirst).slice(0, 300)
);

export type Live<T> = { items: T[]; loading: boolean; error: string | null };

/** Live list of a query's documents (doc id in `id`). */
function useFirestoreLive<T>(q: LiveSource): Live<T> {
    const [state, setState] = useState<Live<T>>({ items: [], loading: true, error: null });
    useEffect(() => {
        if (!q.query) return;
        return onSnapshot(
            q.query,
            (snap) =>
                setState({
                    items: snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
                    loading: false,
                    error: null,
                }),
            (err) => setState((s) => ({ ...s, loading: false, error: errorMessage(err) }))
        );
    }, [q]);
    return state;
}

function useDemoLive<T>(q: LiveSource): Live<T> {
    const data = useSyncExternalStore(demoSubscribe, demoState);
    return useMemo(
        () => ({ items: q.select(data) as T[], loading: false, error: null }),
        [q, data]
    );
}

export const useLive: <T>(q: LiveSource) => Live<T> = DEMO ? useDemoLive : useFirestoreLive;

/* -------------------------------------------------------------- helpers */

const MAX_BATCH = 450; // a batch holds at most 500 writes

type Write = (b: WriteBatch) => void;

/** Commit writes in as few batches as possible (one, atomically, up to 450). */
async function commitWrites(writes: Write[]): Promise<void> {
    for (let i = 0; i < writes.length; i += MAX_BATCH) {
        const batch = writeBatch(db);
        writes.slice(i, i + MAX_BATCH).forEach((w) => w(batch));
        await batch.commit();
    }
}

function fail(message: string): never {
    throw new Error(message);
}

/** A copy of `obj` without `keys` (for demo writes that delete fields). */
function without<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const copy = { ...obj };
    for (const k of keys) delete copy[k];
    return copy;
}

/* ---------------------------------------------------------------- agents */

export type NewAgent = {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
};

function profileFields(a: Omit<NewAgent, "password">) {
    return {
        email: a.email.trim().toLowerCase(),
        firstName: a.firstName.trim(),
        lastName: a.lastName.trim(),
        role: "agent" as Role,
        active: true,
    };
}

function profileData(a: Omit<NewAgent, "password">) {
    return { ...profileFields(a), createdAt: serverTimestamp() };
}

/** Thrown when the Auth account exists but its profile could not be written. */
export class ProfileWriteError extends Error {
    constructor(
        public readonly uid: string,
        public readonly agent: Omit<NewAgent, "password">,
        cause: unknown
    ) {
        super(
            `Le compte de connexion a été créé (uid ${uid}) mais pas sa fiche : ${errorMessage(cause)}`,
            { cause }
        );
    }
}

/**
 * Create an agent account without a Cloud Function: the Auth user is created
 * on a secondary app (so the admin stays signed in), then the profile is
 * written with the admin's own session.
 */
export async function createAgent(agent: NewAgent): Promise<string> {
    if (!agent.email.trim()) fail("Saisissez une adresse e-mail.");
    if (DEMO) {
        const id = demoId("agent");
        await demoWrite(`Agent ${agent.email} créé`, (d) => {
            d.users = [...d.users, { ...profileFields(agent), id, createdAt: demoNow() }];
        });
        return id;
    }
    const secondary = getSecondaryAuth();
    try {
        const cred = await createUserWithEmailAndPassword(
            secondary,
            agent.email.trim(),
            agent.password
        );
        const uid = cred.user.uid;
        try {
            await setDoc(doc(db, "users", uid), profileData(agent));
        } catch (err) {
            // Roll the Auth account back so the e-mail can be reused.
            try {
                await deleteUser(cred.user);
            } catch {
                throw new ProfileWriteError(uid, agent, err);
            }
            throw new Error(
                `La fiche de l'agent n'a pas pu être enregistrée (${errorMessage(err)}). Aucun compte n'a été créé.`,
                { cause: err }
            );
        }
        return uid;
    } finally {
        await signOut(secondary).catch(() => undefined);
    }
}

/** Retry writing the profile of an Auth account created earlier. */
export async function writeAgentProfile(
    uid: string,
    agent: Omit<NewAgent, "password">
): Promise<void> {
    if (DEMO) {
        return demoWrite(`Fiche ${uid} enregistrée`, (d) => {
            d.users = [
                ...d.users.filter((u) => u.id !== uid),
                { ...profileFields(agent), id: uid, createdAt: demoNow() },
            ];
        });
    }
    await setDoc(doc(db, "users", uid), profileData(agent));
}

export async function setUserActive(uid: string, active: boolean): Promise<void> {
    if (DEMO) {
        return demoWrite(`Agent ${uid} ${active ? "activé" : "désactivé"}`, (d) => {
            d.users = d.users.map((u) => (u.id === uid ? { ...u, active } : u));
        });
    }
    await updateDoc(doc(db, "users", uid), { active });
}

/**
 * Change a profile's role. The rules accept a profile write only when the
 * result has a boolean `active`, so an old profile without one gets
 * `active: false` in the same write: what it already meant (it can't sign
 * in), now stored explicitly. Decided from the stored document.
 */
export async function setUserRole(uid: string, role: Role): Promise<void> {
    if (role !== "admin" && role !== "agent") fail("Rôle inconnu.");
    if (DEMO) {
        return demoWrite(`Rôle de ${uid} : ${role}`, (d) => {
            d.users = d.users.map((u) =>
                u.id === uid ? { ...u, role, active: u.active === true } : u
            );
        });
    }
    const ref = doc(db, "users", uid);
    await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) fail("Ce compte n'existe plus.");
        const stored = snap.data() as Partial<UserDoc>;
        tx.update(ref, typeof stored.active === "boolean" ? { role } : { role, active: false });
    });
}

export async function sendReset(email: string): Promise<void> {
    const to = email.trim();
    if (!to) fail("Cet agent n'a pas d'adresse e-mail.");
    if (DEMO) {
        console.info(`[demo] Pas d'e-mail envoyé (réinitialisation pour ${to}).`);
        return;
    }
    await sendPasswordResetEmail(auth, to);
}

/* -------------------------------------------------------------- vehicles */

export type VehicleInput = {
    plate: string;
    brand: string;
    model: string;
    color: string;
    year: number | null;
    notes: string;
};

/**
 * Create or update a vehicle. When the plate key changes, the key copied
 * onto the vehicle's rentals and onto its open reports is updated in the same
 * batch, so agents still find them (the app matches both by plateKey).
 *
 * `_rentals` is kept for the callers' signature only: the vehicle's rentals
 * are read from Firestore, so a list that hasn't loaded yet can't leave
 * stale keys behind.
 */
export async function saveVehicle(
    id: string | null,
    input: VehicleInput,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _rentals: RentalDoc[]
): Promise<void> {
    const plate = plateFields(input.plate);
    if (!plate.plateKey) fail("Plaque invalide : saisissez au moins une lettre ou un chiffre.");
    if (plate.plate.length > MAX_PLATE_LENGTH) {
        fail(`Plaque trop longue (${MAX_PLATE_LENGTH} caractères maximum).`);
    }
    if (input.year !== null && (!Number.isInteger(input.year) || input.year < 1950 || input.year > 2100)) {
        fail("Année invalide.");
    }
    const notes = input.notes.trim();
    const fields = {
        ...plate,
        brand: input.brand.trim(),
        model: input.model.trim(),
        color: input.color.trim(),
    };

    if (DEMO) return demoSaveVehicle(id, fields, input.year, notes);

    const base = { ...fields, updatedAt: serverTimestamp() };
    if (!id) {
        await addDoc(collection(db, "vehicles"), {
            ...base,
            ...(input.year !== null ? { year: input.year } : {}),
            ...(notes ? { notes } : {}),
            createdAt: serverTimestamp(),
        });
        return;
    }

    const ref = doc(db, "vehicles", id);
    const [current, rentalSnap] = await Promise.all([
        getDoc(ref),
        getDocs(query(collection(db, "rentals"), where("vehicleId", "==", id))),
    ]);
    if (!current.exists()) fail("Ce véhicule n'existe plus (il a peut-être été supprimé).");
    const oldKey = vehicleKey(current.data() as VehicleDoc);

    const writes: Write[] = [
        (b) =>
            b.update(ref, {
                ...base,
                year: input.year ?? deleteField(),
                notes: notes || deleteField(),
            }),
    ];
    for (const r of rentalSnap.docs) {
        if (r.data().plateKey !== plate.plateKey) {
            writes.push((b) => b.update(r.ref, { plateKey: plate.plateKey }));
        }
    }
    if (oldKey !== plate.plateKey) {
        for (const reportRef of await openReportsToRekey(id, oldKey)) {
            writes.push((b) => b.update(reportRef, { plateKey: plate.plateKey }));
        }
    }
    await commitWrites(writes);
}

/**
 * Open reports that belong to this vehicle: those linked to it by vehicleId,
 * plus those filed by plate only (vehicleId null, e.g. the car was unknown
 * when reported) under its old key, unless another vehicle shares that key.
 */
async function openReportsToRekey(vehicleId: string, oldKey: string): Promise<DocumentReference[]> {
    const reports = collection(db, "reports");
    const [byVehicle, byKey, sameKey] = await Promise.all([
        getDocs(query(reports, where("vehicleId", "==", vehicleId), where("resolved", "==", false))),
        oldKey
            ? getDocs(query(reports, where("plateKey", "==", oldKey), where("resolved", "==", false)))
            : null,
        oldKey
            ? getDocs(query(collection(db, "vehicles"), where("plateKey", "==", oldKey), limit(2)))
            : null,
    ]);
    const keyIsShared = sameKey?.docs.some((d) => d.id !== vehicleId) ?? false;
    const refs = new Map(byVehicle.docs.map((d) => [d.id, d.ref]));
    for (const d of byKey?.docs ?? []) {
        const owner = (d.data() as ReportDoc).vehicleId ?? null;
        if (owner === vehicleId || (owner === null && !keyIsShared)) refs.set(d.id, d.ref);
    }
    return [...refs.values()];
}

function demoSaveVehicle(
    id: string | null,
    fields: Pick<Vehicle, "plate" | "plateKey" | "plateDigits" | "brand" | "model" | "color">,
    year: number | null,
    notes: string
): Promise<void> {
    const now = demoNow();
    const extra = { ...(year !== null ? { year } : {}), ...(notes ? { notes } : {}) };
    return demoWrite(`Véhicule ${fields.plate} enregistré`, (d) => {
        if (!id) {
            d.vehicles = [...d.vehicles, { ...fields, ...extra, id: demoId("vehicle"), createdAt: now, updatedAt: now }];
            return;
        }
        const old = d.vehicles.find((v) => v.id === id);
        const oldKey = old ? vehicleKey(old) : "";
        const keyIsShared = d.vehicles.some((v) => v.id !== id && vehicleKey(v) === oldKey);
        d.vehicles = d.vehicles.map((v) => {
            if (v.id !== id) return v;
            return { ...without(v, ["year", "notes"]), ...fields, ...extra, updatedAt: now };
        });
        d.rentals = d.rentals.map((r) => (r.vehicleId === id ? { ...r, plateKey: fields.plateKey } : r));
        if (oldKey !== fields.plateKey) {
            d.reports = d.reports.map((r) =>
                !r.resolved &&
                (r.vehicleId === id || (r.vehicleId === null && r.plateKey === oldKey && !keyIsShared))
                    ? { ...r, plateKey: fields.plateKey }
                    : r
            );
        }
    });
}

/**
 * Delete a vehicle document. Its rentals and reports stay (Locations lists
 * them under "Véhicule supprimé"); agents no longer find the car by its plate.
 */
export async function deleteVehicle(id: string): Promise<void> {
    if (DEMO) {
        return demoWrite(`Véhicule ${id} supprimé`, (d) => {
            d.vehicles = d.vehicles.filter((v) => v.id !== id);
        });
    }
    await deleteDoc(doc(db, "vehicles", id));
}

/** Vehicles (and their rentals) missing the plate lookup keys. */
export function staleKeys(vehicles: VehicleDoc[], rentals: RentalDoc[]) {
    const staleVehicles = vehicles.filter(
        (v) => (v.plate ?? "").trim() !== "" && (!v.plateKey || typeof v.plateDigits !== "string")
    );
    const byId = new Map(vehicles.map((v) => [v.id, v]));
    const staleRentals = rentals.filter((r) => {
        const v = byId.get(r.vehicleId);
        return !r.plateKey && v && vehicleKey(v) !== "";
    });
    return { staleVehicles, staleRentals, byId };
}

/**
 * Maintenance: add plateKey/plateDigits to old vehicle docs that only have
 * `plate`, and copy the key onto rentals that miss it. Returns the counts.
 */
export async function backfillPlateKeys(
    vehicles: VehicleDoc[],
    rentals: RentalDoc[]
): Promise<{ vehicles: number; rentals: number }> {
    const { staleVehicles, staleRentals, byId } = staleKeys(vehicles, rentals);
    if (DEMO) {
        const now = demoNow();
        await demoWrite("Clés de recherche ajoutées", (d) => {
            const ids = new Set(staleVehicles.map((v) => v.id));
            d.vehicles = d.vehicles.map((v) => {
                if (!ids.has(v.id)) return v;
                const { plateKey, plateDigits } = plateFields(v.plate);
                return { ...v, plateKey, plateDigits, updatedAt: now };
            });
            const rentalIds = new Set(staleRentals.map((r) => r.id));
            d.rentals = d.rentals.map((r) => {
                const v = byId.get(r.vehicleId);
                return rentalIds.has(r.id) && v ? { ...r, plateKey: vehicleKey(v) } : r;
            });
        });
        return { vehicles: staleVehicles.length, rentals: staleRentals.length };
    }
    const writes: Write[] = [];
    for (const v of staleVehicles) {
        const { plateKey, plateDigits } = plateFields(v.plate);
        writes.push((b) =>
            b.update(doc(db, "vehicles", v.id), { plateKey, plateDigits, updatedAt: serverTimestamp() })
        );
    }
    for (const r of staleRentals) {
        const v = byId.get(r.vehicleId);
        if (!v) continue;
        const plateKey = vehicleKey(v);
        writes.push((b) => b.update(doc(db, "rentals", r.id), { plateKey }));
    }
    await commitWrites(writes);
    return { vehicles: staleVehicles.length, rentals: staleRentals.length };
}

/* --------------------------------------------------------------- rentals */

export type RentalInput = {
    vehicleId: string;
    plateKey: string;
    clientName: string;
    clientPhone: string;
    clientDocument: string;
    startDate: Timestamp;
    dueDate: Timestamp;
    status: RentalStatus;
    notes: string;
};

function checkStatus(status: RentalStatus): void {
    if (!RENTAL_STATUSES.includes(status)) fail(`Statut inconnu : ${String(status)}.`);
}

/** Throws a French message when the input can't make a valid rental. */
function checkRental(input: RentalInput): void {
    if (!input.vehicleId) fail("Choisissez un véhicule.");
    if (!input.plateKey) fail("Ce véhicule n'a pas de plaque valide. Corrigez-le d'abord.");
    if (!input.clientName.trim()) fail("Indiquez le nom du client.");
    if (!input.startDate || !input.dueDate) fail("Indiquez la date de début et la date d'échéance.");
    if (input.dueDate.toMillis() < input.startDate.toMillis()) {
        fail("L'échéance ne peut pas précéder le début.");
    }
    checkStatus(input.status);
}

/**
 * Create or update a rental. On update, returnedAt is decided from the
 * stored document inside a transaction (not from the possibly stale copy on
 * screen): it is kept when the rental was already Returned, stamped when it
 * becomes Returned, and cleared for any other status.
 */
export async function saveRental(
    existing: RentalDoc | null,
    input: RentalInput
): Promise<void> {
    checkRental(input);
    const phone = input.clientPhone.trim();
    const document = input.clientDocument.trim();
    const notes = input.notes.trim();
    const fields = {
        vehicleId: input.vehicleId,
        plateKey: input.plateKey,
        clientName: input.clientName.trim(),
        startDate: input.startDate,
        dueDate: input.dueDate,
        status: input.status,
    };

    if (DEMO) return demoSaveRental(existing, fields, { phone, document, notes });

    const base = { ...fields, updatedAt: serverTimestamp() };
    if (!existing) {
        await addDoc(collection(db, "rentals"), {
            ...base,
            ...(phone ? { clientPhone: phone } : {}),
            ...(document ? { clientDocument: document } : {}),
            ...(notes ? { notes } : {}),
            returnedAt: input.status === "Returned" ? serverTimestamp() : null,
            createdAt: serverTimestamp(),
        });
        return;
    }

    const ref = doc(db, "rentals", existing.id);
    await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) fail("Cette location n'existe plus (elle a peut-être été supprimée).");
        tx.update(ref, {
            ...base,
            ...returnedAtUpdate(snap.data() as RentalDoc, input.status),
            clientPhone: phone || deleteField(),
            clientDocument: document || deleteField(),
            notes: notes || deleteField(),
        });
    });
}

/** The returnedAt change for a status change, given the stored rental. */
function returnedAtUpdate(stored: Pick<RentalDoc, "status" | "returnedAt">, status: RentalStatus) {
    if (status !== "Returned") return { returnedAt: null };
    if (stored.status === "Returned" && stored.returnedAt) return {};
    return { returnedAt: serverTimestamp() };
}

function demoSaveRental(
    existing: RentalDoc | null,
    fields: Pick<Rental, "vehicleId" | "plateKey" | "clientName" | "startDate" | "dueDate" | "status">,
    extra: { phone: string; document: string; notes: string }
): Promise<void> {
    const now = demoNow();
    const optional = {
        ...(extra.phone ? { clientPhone: extra.phone } : {}),
        ...(extra.document ? { clientDocument: extra.document } : {}),
        ...(extra.notes ? { notes: extra.notes } : {}),
    };
    return demoWrite(existing ? "Location mise à jour" : "Location créée", (d) => {
        if (!existing) {
            d.rentals = [
                ...d.rentals,
                {
                    ...fields,
                    ...optional,
                    id: demoId("rental"),
                    returnedAt: fields.status === "Returned" ? now : null,
                    createdAt: now,
                    updatedAt: now,
                },
            ];
            return;
        }
        d.rentals = d.rentals.map((r) => {
            if (r.id !== existing.id) return r;
            const rest = without(r, ["clientPhone", "clientDocument", "notes"]);
            const keep = fields.status === "Returned" && r.status === "Returned" && r.returnedAt;
            return {
                ...rest,
                ...fields,
                ...optional,
                returnedAt: fields.status !== "Returned" ? null : keep ? r.returnedAt : now,
                updatedAt: now,
            };
        });
    });
}

/**
 * Manual status change, status and returnedAt in one transactional write:
 * Returned stamps returnedAt (kept if already Returned); any other status
 * clears it.
 */
export async function setRentalStatus(rental: RentalDoc, status: RentalStatus): Promise<void> {
    checkStatus(status);
    if (DEMO) {
        const now = demoNow();
        return demoWrite(`Location ${rental.id} : ${status}`, (d) => {
            d.rentals = d.rentals.map((r) =>
                r.id !== rental.id
                    ? r
                    : {
                          ...r,
                          status,
                          returnedAt:
                              status !== "Returned"
                                  ? null
                                  : r.status === "Returned" && r.returnedAt
                                    ? r.returnedAt
                                    : now,
                          updatedAt: now,
                      }
            );
        });
    }
    const ref = doc(db, "rentals", rental.id);
    await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) fail("Cette location n'existe plus (elle a peut-être été supprimée).");
        tx.update(ref, {
            status,
            ...returnedAtUpdate(snap.data() as RentalDoc, status),
            updatedAt: serverTimestamp(),
        });
    });
}

export async function deleteRental(id: string): Promise<void> {
    if (DEMO) {
        return demoWrite(`Location ${id} supprimée`, (d) => {
            d.rentals = d.rentals.filter((r) => r.id !== id);
        });
    }
    await deleteDoc(doc(db, "rentals", id));
}

/* --------------------------------------------------------------- reports */

export async function setReportResolved(
    id: string,
    resolved: boolean,
    adminUid: string
): Promise<void> {
    if (DEMO) {
        const now = demoNow();
        return demoWrite(`Signalement ${id} ${resolved ? "traité" : "rouvert"}`, (d) => {
            d.reports = d.reports.map((r) =>
                r.id !== id
                    ? r
                    : resolved
                      ? { ...r, resolved: true, resolvedAt: now, resolvedBy: adminUid }
                      : { ...r, resolved: false, resolvedAt: null, resolvedBy: null }
            );
        });
    }
    await updateDoc(
        doc(db, "reports", id),
        resolved
            ? { resolved: true, resolvedAt: serverTimestamp(), resolvedBy: adminUid }
            : { resolved: false, resolvedAt: null, resolvedBy: null }
    );
}
