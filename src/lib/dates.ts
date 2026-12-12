import { Timestamp } from "firebase/firestore";

type TsLike = { toDate(): Date } | null | undefined;

function pad(n: number): string {
    return String(n).padStart(2, "0");
}

/** "YYYY-MM-DD" for <input type="date">, from local date parts. */
export function toInputDate(value: TsLike | Date): string {
    if (!value) return "";
    const d = value instanceof Date ? value : value.toDate();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** <input type="date"> value to a Timestamp at local midnight, or null. */
export function fromInputDate(value: string): Timestamp | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(d.getTime()) ? null : Timestamp.fromDate(d);
}

export function startOfToday(): Date {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** True when the date's day is before today (a due date that has passed). */
export function isBeforeToday(value: TsLike): boolean {
    if (!value) return false;
    return value.toDate().getTime() < startOfToday().getTime();
}

export function formatDate(value: TsLike): string {
    if (!value) return "—";
    return value.toDate().toLocaleDateString("fr-FR");
}

export function formatDateTime(value: TsLike): string {
    if (!value) return "—";
    const d = value.toDate();
    return `${d.toLocaleDateString("fr-FR")} ${d.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
    })}`;
}

/** Seconds for sorting; missing or pending server timestamps sort as "now". */
export function seconds(value: { seconds: number } | null | undefined): number {
    return value?.seconds ?? Date.now() / 1000;
}
