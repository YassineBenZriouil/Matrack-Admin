import { Suspense, lazy } from "react";

import { LoadGuard } from "../LoadGuard";
import { useReducedMotion } from "../support";

// Own chunk, with the motion library it needs: neither is in the entry bundle.
const CountUp = lazy(() => import("./vendor/CountUp"));

const format = (n: number) => n.toLocaleString("fr-FR");

/**
 * React Bits "CountUp" in its "roll" mode (an odometer: each digit rolls into place) for the
 * overview counts. It inherits currentColor and the system font, so it follows the theme with
 * no colour of its own. When a live count changes, the digits roll from the old value to the
 * new one. While the data loads it shows a dash and does not animate; under reduced motion,
 * while the chunk loads or if it fails, the plain number is shown.
 */
export function CountUpNumber({ value, loading }: { value: number; loading: boolean }) {
    const still = useReducedMotion();
    if (loading) return <span className="mt-count mt-count-pending">—</span>;
    const plain = <span className="mt-count">{format(value)}</span>;
    if (still) return plain;
    return (
        <LoadGuard fallback={plain}>
            <Suspense fallback={plain}>
                <CountUp
                    className="mt-count"
                    to={value}
                    from={0}
                    mode="roll"
                    duration={1.1}
                    easing="easeOut"
                    separator={"\u202f"}
                    trigger="load"
                />
            </Suspense>
        </LoadGuard>
    );
}
