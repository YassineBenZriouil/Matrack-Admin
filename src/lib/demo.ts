/**
 * Demo mode for the admin panel: a made-up admin session and live lists on
 * in-memory sample data (the fixtures shared with the app, shared/demo.ts).
 * Firebase is never initialized, so no .env is needed. For screenshots.
 *
 * Turn it on with VITE_DEMO=1 (dev server or build, e.g.
 * `VITE_DEMO=1 npm run dev`), or in the dev server only with ?demo=1 in the
 * URL (remembered for the tab; ?demo=0 turns it off). A production build
 * never reads the URL: import.meta.env.DEV is false there, so that branch is
 * removed from the bundle.
 *
 * Writes change the in-memory data (lost on reload); e-mails are not sent.
 */
import { createDemoData, DEMO_ADMIN_UID, demoTimestamp } from "@shared/demo";
import type { TimestampLike } from "@shared/model";

import type { RentalDoc, ReportDoc, ScanDoc, UserDoc, VehicleDoc } from "./data";

/** Dev server only: ?demo=1 turns demo mode on for the tab, ?demo=0 off. */
function urlDemoFlag(): boolean {
    if (typeof window === "undefined") return false;
    const KEY = "mattrak-demo";
    const param = new URLSearchParams(window.location.search).get("demo");
    try {
        if (param === "1") window.sessionStorage.setItem(KEY, "1");
        if (param === "0") window.sessionStorage.removeItem(KEY);
        return window.sessionStorage.getItem(KEY) === "1";
    } catch {
        return param === "1";
    }
}

// A constant expression, so a production build without VITE_DEMO folds it
// to false and drops the demo code and fixtures from the bundle.
export const DEMO: boolean =
    import.meta.env.VITE_DEMO === "1" || (import.meta.env.DEV && urlDemoFlag());

export type DemoState = {
    readonly users: UserDoc[];
    readonly vehicles: VehicleDoc[];
    readonly rentals: RentalDoc[];
    readonly reports: ReportDoc[];
    readonly scans: ScanDoc[];
};

function initialState(): DemoState {
    const data = createDemoData();
    return {
        users: data.users.map(({ uid, ...rest }) => ({ ...rest, id: uid })),
        vehicles: data.vehicles,
        rentals: data.rentals,
        reports: data.reports,
        scans: data.scans,
    };
}

let state: DemoState | null = null;
const listeners = new Set<() => void>();

/** The current demo data. A new object after every write (for React). */
export function demoState(): DemoState {
    state ??= initialState();
    return state;
}

export function demoSubscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * Apply a write to the demo data. `change` gets a copy whose arrays it may
 * replace (never mutate the items in place), then every live list re-renders.
 */
export async function demoWrite(
    notice: string,
    change: (draft: { -readonly [K in keyof DemoState]: DemoState[K] }) => void
): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const draft = { ...demoState() };
    change(draft);
    state = draft;
    console.info(`[demo] ${notice} (in memory only)`);
    listeners.forEach((l) => l());
}

export function demoNow(): TimestampLike {
    return demoTimestamp(new Date());
}

let counter = 0;

export function demoId(prefix: string): string {
    counter += 1;
    return `demo-${prefix}-${Date.now().toString(36)}-${counter}`;
}

export { DEMO_ADMIN_UID };
