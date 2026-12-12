/**
 * Firestore reads and writes for the admin panel. Schema: shared/model.ts.
 * Every write runs as the signed-in admin (Firestore rules let admins write
 * everything). Old documents may miss fields, so reads are typed loosely.
 */
import {
    addDoc,
    collection,
    deleteDoc,
    deleteField,
    doc,
    limit,
    onSnapshot,
    orderBy,
    query,
    type Query,
    serverTimestamp,
    setDoc,
    Timestamp,
    updateDoc,
    where,
    writeBatch,
} from "firebase/firestore";
import {
    createUserWithEmailAndPassword,
    deleteUser,
    sendPasswordResetEmail,
    signOut,
} from "firebase/auth";
import { useEffect, useState } from "react";

import {
    normalizePlate,
    plateFields,
    type Rental,
    type RentalStatus,
    type Report,
    type Role,
    type Scan,
    type UserProfile,
    type Vehicle,
} from "@shared/model";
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
/** The doc id is the Auth uid; it is read into `id`, like the other docs. */
export type UserDoc = Omit<Loose<UserProfile, "firstName" | "lastName" | "createdAt">, "uid"> & {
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

/** The vehicle's rental that is not Returned, most recent start first. */
export function openRentalOf(vehicleId: string, rentals: RentalDoc[]): RentalDoc | null {
    const open = rentals
        .filter((r) => r.vehicleId === vehicleId && r.status !== "Returned")
        .sort((a, b) => (b.startDate?.seconds ?? 0) - (a.startDate?.seconds ?? 0));
    return open[0] ?? null;
}

/* --------------------------------------------------------------- queries */

// Module-level constants: stable references for useLive's effect.
export const usersQuery = collection(db, "users");
export const vehiclesQuery = collection(db, "vehicles");
export const rentalsQuery = collection(db, "rentals");
export const reportsQuery = collection(db, "reports");
export const openReportsQuery = query(reportsQuery, where("resolved", "==", false));
export const latestScansQuery = query(
    collection(db, "scans"),
    orderBy("createdAt", "desc"),
    limit(300)
);

export type Live<T> = { items: T[]; loading: boolean; error: string | null };

/** Live list of a query's documents (doc id in `id`). */
export function useLive<T>(q: Query): Live<T> {
    const [state, setState] = useState<Live<T>>({ items: [], loading: true, error: null });
    useEffect(
        () =>
            onSnapshot(
                q,
                (snap) =>
                    setState({
                        items: snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
                        loading: false,
                        error: null,
                    }),
                (err) => setState((s) => ({ ...s, loading: false, error: errorMessage(err) }))
            ),
        [q]
    );
    return state;
}

/* ---------------------------------------------------------------- agents */

export type NewAgent = {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
};

function profileData(a: Omit<NewAgent, "password">) {
    return {
        email: a.email.trim().toLowerCase(),
        firstName: a.firstName.trim(),
        lastName: a.lastName.trim(),
        role: "agent" as Role,
        active: true,
        createdAt: serverTimestamp(),
    };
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
    await setDoc(doc(db, "users", uid), profileData(agent));
}

export async function setUserActive(uid: string, active: boolean): Promise<void> {
    await updateDoc(doc(db, "users", uid), { active });
}

export async function setUserRole(uid: string, role: Role): Promise<void> {
    await updateDoc(doc(db, "users", uid), { role });
}

export async function sendReset(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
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
 * onto the vehicle's rentals is updated too, so agents still find them.
 */
export async function saveVehicle(
    id: string | null,
    input: VehicleInput,
    rentals: RentalDoc[]
): Promise<void> {
    const plate = plateFields(input.plate);
    const base = {
        ...plate,
        brand: input.brand.trim(),
        model: input.model.trim(),
        color: input.color.trim(),
        updatedAt: serverTimestamp(),
    };
    const notes = input.notes.trim();

    if (!id) {
        await addDoc(collection(db, "vehicles"), {
            ...base,
            ...(input.year !== null ? { year: input.year } : {}),
            ...(notes ? { notes } : {}),
            createdAt: serverTimestamp(),
        });
        return;
    }

    const batch = writeBatch(db);
    batch.update(doc(db, "vehicles", id), {
        ...base,
        year: input.year ?? deleteField(),
        notes: notes || deleteField(),
    });
    for (const r of rentals) {
        if (r.vehicleId === id && r.plateKey !== plate.plateKey) {
            batch.update(doc(db, "rentals", r.id), { plateKey: plate.plateKey });
        }
    }
    await batch.commit();
}

export async function deleteVehicle(id: string): Promise<void> {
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
    const writes: Array<(b: ReturnType<typeof writeBatch>) => void> = [];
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
    // A batch holds at most 500 writes.
    for (let i = 0; i < writes.length; i += 400) {
        const batch = writeBatch(db);
        writes.slice(i, i + 400).forEach((w) => w(batch));
        await batch.commit();
    }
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

export async function saveRental(
    existing: RentalDoc | null,
    input: RentalInput
): Promise<void> {
    const phone = input.clientPhone.trim();
    const document = input.clientDocument.trim();
    const notes = input.notes.trim();
    const base = {
        vehicleId: input.vehicleId,
        plateKey: input.plateKey,
        clientName: input.clientName.trim(),
        startDate: input.startDate,
        dueDate: input.dueDate,
        status: input.status,
        updatedAt: serverTimestamp(),
    };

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

    const returnedAt =
        input.status !== "Returned"
            ? { returnedAt: null }
            : existing.returnedAt
              ? {}
              : { returnedAt: serverTimestamp() };
    await updateDoc(doc(db, "rentals", existing.id), {
        ...base,
        ...returnedAt,
        clientPhone: phone || deleteField(),
        clientDocument: document || deleteField(),
        notes: notes || deleteField(),
    });
}

/** Manual status change. Returned stamps returnedAt; any other status clears it. */
export async function setRentalStatus(rental: RentalDoc, status: RentalStatus): Promise<void> {
    const returnedAt =
        status !== "Returned"
            ? null
            : rental.status === "Returned" && rental.returnedAt
              ? rental.returnedAt
              : serverTimestamp();
    await updateDoc(doc(db, "rentals", rental.id), {
        status,
        returnedAt,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteRental(id: string): Promise<void> {
    await deleteDoc(doc(db, "rentals", id));
}

/* --------------------------------------------------------------- reports */

export async function setReportResolved(
    id: string,
    resolved: boolean,
    adminUid: string
): Promise<void> {
    await updateDoc(
        doc(db, "reports", id),
        resolved
            ? { resolved: true, resolvedAt: serverTimestamp(), resolvedBy: adminUid }
            : { resolved: false, resolvedAt: null, resolvedBy: null }
    );
}
