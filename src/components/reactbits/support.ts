import { useSyncExternalStore } from "react";

// Shared plumbing for the React Bits wrappers (Radar on the login, CountUp on the overview).
// The animated components load with React.lazy into their own chunks, and only when they
// will actually run: never under reduced motion, never without the canvas context they need.

const reducedQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");

/** Live prefers-reduced-motion. */
export function useReducedMotion(): boolean {
    return useSyncExternalStore(
        (listener) => {
            const q = reducedQuery();
            q.addEventListener("change", listener);
            return () => q.removeEventListener("change", listener);
        },
        () => reducedQuery().matches
    );
}

/** False while the tab is hidden, so a render loop can pause. */
export function usePageVisible(): boolean {
    return useSyncExternalStore(
        (listener) => {
            document.addEventListener("visibilitychange", listener);
            return () => document.removeEventListener("visibilitychange", listener);
        },
        () => !document.hidden
    );
}

let webgl2: boolean | null = null;
/** Whether this browser hands out a WebGL2 context. Probed once; the probe context is released. */
export function canUseWebGL2(): boolean {
    if (webgl2 !== null) return webgl2;
    try {
        if (typeof WebGL2RenderingContext === "undefined") return (webgl2 = false);
        const gl = document.createElement("canvas").getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        webgl2 = gl !== null;
    } catch {
        webgl2 = false;
    }
    return webgl2;
}
