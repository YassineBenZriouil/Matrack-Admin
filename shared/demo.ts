/**
 * Demo fixtures shared by the mobile app (lib/demo) and the admin panel
 * (admin/src/lib/demo.ts). Used when demo mode is on, so screenshots never
 * show real accounts or data. Every name, phone, document number and e-mail
 * below is made up.
 *
 * Pure TypeScript, like model.ts: no React Native, Firebase, DOM,
 * process.env or import.meta, so both sides can import it.
 *
 * Dates are relative to `now`, so the demo always looks current:
 * - 8 vehicles with Moroccan, French and Spanish plates
 * - rentals in every status (Active, Due, Overdue, Returned), one car never
 *   rented, one car with an old returned rental and a new active one
 * - two vehicles sharing digits (12345-ب-6, 12345-و-6) for the OCR picker
 * - 2 open reports and 1 resolved one
 * - 15 scans for the demo agent over the last 5 days, a few for another agent
 */
import {
    currentRental,
    displayStatus,
    plateFields,
    type DisplayStatus,
    type Rental,
    type RentalStatus,
    type Report,
    type ReportLocation,
    type Scan,
    type TimestampLike,
    type UserProfile,
    type Vehicle,
} from "./model";

/** A Firestore-Timestamp-like value (seconds, nanoseconds, toDate). */
export function demoTimestamp(date: Date): TimestampLike & {
    toMillis(): number;
    valueOf(): string;
} {
    const ms = date.getTime();
    const seconds = Math.floor(ms / 1000);
    const nanoseconds = (ms - seconds * 1000) * 1_000_000;
    return {
        seconds,
        nanoseconds,
        toDate: () => new Date(ms),
        toMillis: () => ms,
        // Same shape as Timestamp.valueOf: sorts correctly as a string.
        valueOf: () => `${String(seconds + 62135596800).padStart(12, "0")}.${String(nanoseconds).padStart(9, "0")}`,
    };
}

export const DEMO_AGENT_UID = "demo-agent-salma";
export const DEMO_AGENT2_UID = "demo-agent-mehdi";
export const DEMO_ADMIN_UID = "demo-admin-nadia";

export type DemoData = {
    users: UserProfile[];
    vehicles: Vehicle[];
    rentals: Rental[];
    reports: Report[];
    scans: Scan[];
};

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

/** Casablanca, around the agencies. */
const LOCATIONS: ReportLocation[] = [
    { latitude: 33.5899, longitude: -7.6325, accuracy: 12 },
    { latitude: 33.5731, longitude: -7.5898, accuracy: 25 },
    { latitude: 33.5951, longitude: -7.6187, accuracy: null },
];

export function createDemoData(now: Date = new Date()): DemoData {
    const t = now.getTime();
    const ago = (ms: number) => demoTimestamp(new Date(t - ms));
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    /** Local midnight, `days` from today (negative = past), like the admin's date inputs. */
    const day = (days: number) =>
        demoTimestamp(new Date(midnight.getFullYear(), midnight.getMonth(), midnight.getDate() + days));

    /* ------------------------------------------------------------ users */

    const user = (
        uid: string,
        firstName: string,
        lastName: string,
        role: UserProfile["role"],
        active: boolean,
        daysAgo: number
    ): UserProfile => ({
        uid,
        email: `${firstName}.${lastName}@example.com`.toLowerCase(),
        firstName,
        lastName,
        role,
        active,
        createdAt: ago(daysAgo * DAY),
    });

    const users: UserProfile[] = [
        user(DEMO_ADMIN_UID, "Nadia", "Fassi", "admin", true, 120),
        user(DEMO_AGENT_UID, "Salma", "Idrissi", "agent", true, 90),
        user(DEMO_AGENT2_UID, "Mehdi", "Alaoui", "agent", true, 60),
        user("demo-agent-sara", "Sara", "Bennani", "agent", false, 45),
    ];

    /* --------------------------------------------------------- vehicles */

    const vehicle = (
        id: string,
        plate: string,
        brand: string,
        model: string,
        color: string,
        year: number,
        daysAgo: number,
        notes?: string
    ): Vehicle => ({
        id,
        ...plateFields(plate),
        brand,
        model,
        color,
        year,
        ...(notes ? { notes } : {}),
        createdAt: ago(daysAgo * DAY),
        updatedAt: ago(Math.min(daysAgo, 7) * DAY),
    });

    const vehicles: Vehicle[] = [
        vehicle("demo-v1", "12345-ب-6", "Dacia", "Logan", "Blanc", 2022, 110),
        vehicle("demo-v2", "8421-أ-1", "Renault", "Clio", "Gris", 2021, 100),
        vehicle("demo-v3", "AB-123-CD", "Peugeot", "208", "Noir", 2023, 80),
        vehicle("demo-v4", "1234 KLM", "Seat", "Ibiza", "Rouge", 2020, 75),
        vehicle("demo-v5", "56789-د-26", "Hyundai", "Accent", "Bleu", 2024, 10, "Neuve, pas encore louée."),
        vehicle("demo-v6", "GH-456-JK", "Citroën", "C3", "Blanc", 2021, 70),
        vehicle("demo-v7", "5678 BCD", "Toyota", "Yaris", "Gris", 2022, 65),
        vehicle("demo-v8", "12345-و-6", "Kia", "Picanto", "Rouge", 2023, 50, "Rayure portière arrière gauche."),
    ];
    const byId = new Map(vehicles.map((v) => [v.id, v]));

    /* ---------------------------------------------------------- rentals */

    const rental = (
        id: string,
        vehicleId: string,
        clientName: string,
        clientPhone: string,
        clientDocument: string,
        start: number,
        due: number,
        status: RentalStatus,
        notes?: string
    ): Rental => {
        const returned = status === "Returned";
        return {
            id,
            vehicleId,
            plateKey: byId.get(vehicleId)?.plateKey ?? "",
            clientName,
            clientPhone,
            clientDocument,
            startDate: day(start),
            dueDate: day(due),
            returnedAt: returned ? demoTimestamp(new Date(t + due * DAY - 2 * HOUR)) : null,
            status,
            ...(notes ? { notes } : {}),
            createdAt: day(start),
            updatedAt: returned ? demoTimestamp(new Date(t + due * DAY - 2 * HOUR)) : ago(1 * DAY),
        };
    };

    const rentals: Rental[] = [
        rental("demo-r1", "demo-v1", "Youssef El Amrani", "+212 6 11 22 33 44", "BK204518", -3, 4, "Active"),
        rental("demo-r2", "demo-v2", "Claire Martin", "+33 6 12 34 56 78", "19AB45612", -12, -3, "Overdue", "Ne répond plus depuis lundi."),
        rental("demo-r3", "demo-v3", "Javier Moreno", "+34 612 345 678", "X1234567L", -6, 0, "Due"),
        rental("demo-r4", "demo-v4", "Imane Benali", "+212 6 55 44 33 22", "EE781203", -20, -10, "Returned"),
        rental("demo-r5", "demo-v6", "Lucía García", "+34 655 123 987", "Y7654321K", -30, -22, "Returned"),
        rental("demo-r6", "demo-v6", "Karim Tazi", "+212 6 70 80 90 10", "BH559021", -2, 9, "Active"),
        rental("demo-r7", "demo-v7", "Omar Chraibi", "+212 6 61 72 83 94", "BJ330147", -15, -5, "Overdue"),
        rental("demo-r8", "demo-v8", "Thomas Durand", "+33 7 81 92 03 14", "21CD78345", -9, -4, "Returned"),
    ];

    /* ---------------------------------------------------------- reports */

    const agentEmail = (uid: string) => users.find((u) => u.uid === uid)?.email ?? "";
    const report = (
        id: string,
        vehicleId: string,
        rentalId: string,
        agentUid: string,
        note: string,
        location: ReportLocation | null,
        hoursAgo: number,
        resolvedHoursAgo?: number
    ): Report => {
        const v = byId.get(vehicleId);
        const resolved = resolvedHoursAgo !== undefined;
        return {
            id,
            vehicleId,
            rentalId,
            plate: v?.plate ?? "",
            plateKey: v?.plateKey ?? "",
            agentUid,
            agentEmail: agentEmail(agentUid),
            note,
            location,
            createdAt: ago(hoursAgo * HOUR),
            resolved,
            resolvedAt: resolved ? ago(resolvedHoursAgo * HOUR) : null,
            resolvedBy: resolved ? DEMO_ADMIN_UID : null,
        };
    };

    const reports: Report[] = [
        report(
            "demo-rep1",
            "demo-v2",
            "demo-r2",
            DEMO_AGENT_UID,
            "Voiture garée devant l'agence Maârif, client injoignable.",
            LOCATIONS[0],
            5
        ),
        report(
            "demo-rep2",
            "demo-v7",
            "demo-r7",
            DEMO_AGENT2_UID,
            "Vue sur le parking du Morocco Mall, pneu avant droit à plat.",
            LOCATIONS[1],
            28
        ),
        report(
            "demo-rep3",
            "demo-v8",
            "demo-r8",
            DEMO_AGENT_UID,
            "Retard de rendu, véhicule repéré boulevard d'Anfa.",
            LOCATIONS[2],
            110,
            98
        ),
    ];

    /* ------------------------------------------------------------ scans */

    const statusOf = (vehicleId: string | null): DisplayStatus => {
        if (!vehicleId) return "Unknown";
        return displayStatus(true, currentRental(rentals.filter((r) => r.vehicleId === vehicleId)));
    };
    const scan = (n: number, agentUid: string, hoursAgo: number, plateOrId: string): Scan => {
        const v = byId.get(plateOrId) ?? null;
        const fields = plateFields(v ? v.plate : plateOrId);
        return {
            id: `demo-s${n}`,
            agentUid,
            plate: fields.plate,
            plateKey: fields.plateKey,
            result: statusOf(v?.id ?? null),
            vehicleId: v?.id ?? null,
            createdAt: ago(hoursAgo * HOUR),
        };
    };

    const salma: [number, string][] = [
        [0.4, "demo-v2"],
        [1.3, "demo-v1"],
        [2.6, "demo-v3"],
        [5.1, "77421-ب-8"],
        [9.4, "demo-v7"],
        [20.2, "demo-v6"],
        [26.5, "demo-v5"],
        [30.8, "demo-v4"],
        [47.3, "demo-v2"],
        [52.6, "EF-908-GH"],
        [70.1, "demo-v8"],
        [75.4, "demo-v3"],
        [96.2, "demo-v1"],
        [100.7, "demo-v7"],
        [118.9, "9876 XYZ"],
    ];
    const mehdi: [number, string][] = [
        [3.2, "demo-v7"],
        [8.8, "demo-v6"],
        [27.9, "demo-v2"],
        [50.5, "4455 MNP"],
    ];
    const scans: Scan[] = [
        ...salma.map(([h, p], i) => scan(i + 1, DEMO_AGENT_UID, h, p)),
        ...mehdi.map(([h, p], i) => scan(salma.length + i + 1, DEMO_AGENT2_UID, h, p)),
    ];

    return { users, vehicles, rentals, reports, scans };
}
