import { Timestamp } from "firebase/firestore";

import { getLang, localeOf } from "../i18n/core";

type TsLike = { toDate(): Date } | null | undefined;

function pad(n: number): string {
    return String(n).padStart(2, "0");
}

/**
 * The value as a Date, or null. Old documents may hold a date as a string or
 * a number instead of a Timestamp: those read as missing, never as a crash.
 */
function asDate(value: TsLike): Date | null {
    if (!value || typeof (value as { toDate?: unknown }).toDate !== "function") return null;
    const d = value.toDate();
    return Number.isNaN(d.getTime()) ? null : d;
}

/** "YYYY-MM-DD" for <input type="date">, from local date parts. */
export function toInputDate(value: TsLike | Date): string {
    const d = value instanceof Date ? value : asDate(value);
    if (!d) return "";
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
    const d = asDate(value);
    return d !== null && d.getTime() < startOfToday().getTime();
}

/** The date in the UI language's format: 13/12/2026 (en-GB and fr-FR are both day first). */
export function formatDate(value: TsLike): string {
    return asDate(value)?.toLocaleDateString(localeOf(getLang())) ?? "—";
}

export function formatDateTime(value: TsLike): string {
    const d = asDate(value);
    if (!d) return "—";
    const locale = localeOf(getLang());
    return `${d.toLocaleDateString(locale)} ${d.toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
    })}`;
}

/** Seconds for sorting; missing or pending server timestamps sort as "now". */
export function seconds(value: { seconds: number } | null | undefined): number {
    return typeof value?.seconds === "number" ? value.seconds : Date.now() / 1000;
}
