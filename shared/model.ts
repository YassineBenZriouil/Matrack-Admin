/**
 * Shared data contract for the Mattrak mobile app and the admin web panel.
 * Pure TypeScript only: no React Native, Firebase or DOM imports, so both
 * sides can import this file.
 *
 * Firestore collections
 * ---------------------
 * users/{uid}        UserProfile   created by an admin only (doc id = Auth uid)
 * vehicles/{id}      Vehicle       admin writes, agents read
 * rentals/{id}       Rental        admin writes, agents read
 * reports/{id}       Report        agents create, admin reads and resolves
 * scans/{id}         Scan          agents create their own, admin reads all
 *
 * Dates are Firestore Timestamps in the database. In this file they are typed
 * as `TimestampLike` so the module stays SDK-free.
 *
 * No images are stored anywhere: every field is text, number or date.
 */

export interface TimestampLike {
    seconds: number;
    nanoseconds: number;
    toDate(): Date;
}

/* ------------------------------------------------------------------ users */

export type Role = "admin" | "agent";

export interface UserProfile {
    uid: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    /** An admin turns this off to block an agent without deleting them. */
    active: boolean;
    createdAt: TimestampLike;
}

/* --------------------------------------------------------------- vehicles */

export interface Vehicle {
    id: string;
    /** As the admin typed it, for display: "12345-ب-6", "B 1234 XYZ". */
    plate: string;
    /** normalizePlate(plate): the exact lookup key. */
    plateKey: string;
    /** plateDigits(plate): fallback lookup when OCR misses the letters. */
    plateDigits: string;
    brand: string;
    model: string;
    color: string;
    year?: number;
    notes?: string;
    createdAt: TimestampLike;
    updatedAt: TimestampLike;
}

/* ---------------------------------------------------------------- rentals */

/** Set by hand by the admin. Agents can never change it. */
export const RENTAL_STATUSES = ["Active", "Due", "Overdue", "Returned"] as const;
export type RentalStatus = (typeof RENTAL_STATUSES)[number];

export interface Rental {
    id: string;
    vehicleId: string;
    /** Copied from the vehicle so agents can query rentals by plate directly. */
    plateKey: string;
    clientName: string;
    clientPhone?: string;
    /** ID card / passport number, text only. */
    clientDocument?: string;
    startDate: TimestampLike;
    dueDate: TimestampLike;
    returnedAt?: TimestampLike | null;
    status: RentalStatus;
    notes?: string;
    createdAt: TimestampLike;
    updatedAt: TimestampLike;
}

/* ---------------------------------------------------------------- reports */

export interface ReportLocation {
    latitude: number;
    longitude: number;
    accuracy: number | null;
}

/** An agent's report that a car should be returned. Create-only for agents. */
export interface Report {
    id: string;
    vehicleId: string | null;
    rentalId: string | null;
    plate: string;
    plateKey: string;
    agentUid: string;
    agentEmail: string;
    note: string;
    location: ReportLocation | null;
    createdAt: TimestampLike;
    resolved: boolean;
    resolvedAt?: TimestampLike | null;
    resolvedBy?: string | null;
}

/* ------------------------------------------------------------------ scans */

export interface Scan {
    id: string;
    agentUid: string;
    plate: string;
    plateKey: string;
    /** The status shown to the agent at scan time. */
    result: DisplayStatus;
    vehicleId: string | null;
    createdAt: TimestampLike;
}

/* ---------------------------------------------------------- display status */

/**
 * What the agent sees after a scan. Always one word.
 * - a RentalStatus when the car has a rental (open, else the last returned one)
 * - "Available" when the car is known but has never been rented
 * - "Unknown" when the plate is not in the database
 * "Reported" is shown as an extra badge, not instead of the status.
 */
export type DisplayStatus = RentalStatus | "Available" | "Unknown";

/** One-word French labels (the UI language). Keys stay English in the DB. */
export const STATUS_LABELS: Record<DisplayStatus | "Reported", string> = {
    Active: "Actif",
    Due: "Échéance",
    Overdue: "Retard",
    Returned: "Rendu",
    Available: "Libre",
    Unknown: "Inconnu",
    Reported: "Signalé",
};

export type StatusTone = "ok" | "warn" | "danger" | "neutral";

export const STATUS_TONES: Record<DisplayStatus | "Reported", StatusTone> = {
    Active: "ok",
    Due: "warn",
    Overdue: "danger",
    Returned: "neutral",
    Available: "neutral",
    Unknown: "neutral",
    Reported: "warn",
};

/**
 * The rental to show for a vehicle: the most recent one that is not
 * Returned; failing that, the most recent Returned one (status "Rendu");
 * no rentals at all means the car is Available ("Libre").
 */
export function currentRental<R extends Pick<Rental, "status" | "startDate">>(
    rentals: R[]
): R | null {
    const newestFirst = [...rentals].sort(
        (a, b) => (b.startDate?.seconds ?? 0) - (a.startDate?.seconds ?? 0)
    );
    return newestFirst.find((r) => r.status !== "Returned") ?? newestFirst[0] ?? null;
}

export function displayStatus(
    vehicleFound: boolean,
    rental: Pick<Rental, "status"> | null
): DisplayStatus {
    if (!vehicleFound) return "Unknown";
    return rental ? rental.status : "Available";
}

/* ------------------------------------------------------ plate normalizing */

/**
 * Arabic letters used on Moroccan plates, mapped to the Latin letter
 * conventionally used for them, so "12345-ب-6", "12345 B 6" and "12345B6"
 * all give the same key.
 */
const ARABIC_PLATE_LETTERS: Record<string, string> = {
    "ا": "A",
    "أ": "A",
    "إ": "A",
    "آ": "A",
    "ب": "B",
    "د": "D",
    "ه": "H",
    "ة": "H",
    "و": "W",
    "ط": "T",
    "ج": "J",
    "ش": "CH",
    "م": "M",
    "ع": "E",
    "ك": "K",
    "ق": "Q",
    "ر": "R",
    "س": "S",
    "ف": "F",
    "ل": "L",
    "ن": "N",
    "ي": "Y",
    "ى": "Y",
    "ص": "S",
    "ز": "Z",
};

function toAsciiDigits(input: string): string {
    return input
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Canonical lookup key for a plate from any country: Unicode-normalized,
 * Arabic-Indic digits to ASCII, Moroccan Arabic letters to Latin, uppercase,
 * and only letters and digits kept (spaces, dashes, dots, bars removed).
 * Non-Latin scripts (Japanese, Korean, ...) are kept as they are.
 */
export function normalizePlate(input: string): string {
    const nfkc = toAsciiDigits(input.normalize("NFKC"));
    let out = "";
    for (const ch of nfkc) {
        const mapped = ARABIC_PLATE_LETTERS[ch];
        if (mapped) {
            out += mapped;
        } else if (/[\p{L}\p{N}]/u.test(ch)) {
            out += ch.toUpperCase();
        }
    }
    return out;
}

/** Digits only, in order: the fallback key when OCR drops the letters. */
export function plateDigits(input: string): string {
    return toAsciiDigits(input.normalize("NFKC")).replace(/\D/g, "");
}

/**
 * Digit keys to try when the exact plate key has no match. Also tries the
 * text without standalone "1"/"I"/"l"/"|" tokens: OCR often reads the
 * separator bars of a Moroccan plate ("12345 | ب | 6") as "1", and drops the
 * Arabic letter. Keys shorter than 3 digits are too vague and are dropped.
 */
export function plateDigitKeys(input: string): string[] {
    const withoutBars = input.replace(/(^|\s)[1Il|](?=\s|$)/g, " ");
    return [...new Set([plateDigits(input), plateDigits(withoutBars)])].filter(
        (d) => d.length >= 3
    );
}

/** Longest plate text (and key) accepted in vehicles, reports and scans (firestore.rules). */
export const MAX_PLATE_LENGTH = 64;

/**
 * Plate text and key for a scan, cut to MAX_PLATE_LENGTH so a long OCR
 * string is still saved (the rules refuse longer ones). The key is derived
 * from the cut text, then cut too ("ش" becomes two letters).
 */
export function scanPlateFields(plate: string): { plate: string; plateKey: string } {
    const cut = plate.trim().slice(0, MAX_PLATE_LENGTH);
    return { plate: cut, plateKey: normalizePlate(cut).slice(0, MAX_PLATE_LENGTH) };
}
/** Longest report note accepted (firestore.rules). */
export const MAX_NOTE_LENGTH = 1000;

/** Fields to write on a vehicle doc whenever its plate is set or changed. */
export function plateFields(plate: string): Pick<Vehicle, "plate" | "plateKey" | "plateDigits"> {
    const trimmed = plate.trim();
    return {
        plate: trimmed,
        plateKey: normalizePlate(trimmed),
        plateDigits: plateDigits(trimmed),
    };
}

/**
 * A plate laid out strictly left to right for display, as it is read on
 * the plate. Without this, "8421-أ-1" renders as "1-أ-8421": the bidi
 * algorithm gives the line an RTL direction and turns digits that follow
 * an Arabic letter into Arabic numbers. A left-to-right isolate (LRI ...
 * PDI) fixes the direction, and an LRM after each Arabic letter keeps the
 * following digits in place.
 */
export function plateForDisplay(plate: string): string {
    return `\u2066${plate.replace(/([\u0600-\u06FF\u0750-\u077F])/g, "$1\u200E")}\u2069`;
}
