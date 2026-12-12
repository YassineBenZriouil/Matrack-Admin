import { Suspense, lazy } from "react";

import { useResolvedTheme, useTokenValue } from "../../../theme/theme";
import { LoadGuard } from "../LoadGuard";
import { canUseWebGL2, usePageVisible, useReducedMotion } from "../support";

// Own chunk: the WebGL2 radar is not in the login's entry bundle.
const Radar = lazy(() => import("./vendor/Radar"));

/**
 * React Bits "Radar" behind the login hero: a slow monochrome sweep over range rings with a
 * few drifting contacts, an image of what Mattrak does (track the fleet, plate by plate).
 *
 * Adapted to the YBZ Design System in this wrapper, not in the vendored file:
 * - colour: the grey text token of the theme on screen (--c-text-4), re-read on theme change,
 *   with upstream's lightMode compositing in the light theme; no bloom (glow 0), no grain;
 * - quiet: half speed, few contacts, no pointer interaction; paused while the tab is hidden;
 * - decorative and aria-hidden; the documented exception to the YBZ motion rules.
 * Under reduced motion, without WebGL2, while the chunk loads or if it fails, a static SVG of
 * the same rings is shown instead, and the chunk is never requested under reduced motion.
 */
export function RadarBackground({ centerX = 0.5, centerY = 0.5 }: { centerX?: number; centerY?: number }) {
    const still = useReducedMotion();
    const theme = useResolvedTheme();
    const color = useTokenValue("--c-text-4");
    const visible = usePageVisible();
    const animated = !still && canUseWebGL2() && color !== "";
    const fallback = <RadarStatic centerX={centerX} centerY={centerY} />;

    return (
        <div className="mt-radar" aria-hidden="true">
            {animated ? (
                <LoadGuard fallback={fallback}>
                    <Suspense fallback={fallback}>
                        <Radar
                            className="mt-radar-canvas"
                            color={color}
                            backgroundColor="transparent"
                            lightMode={theme === "light"}
                            mode="sweep"
                            speed={0.45}
                            trail={0.3}
                            scale={0.92}
                            ringCount={5}
                            spokeCount={12}
                            ticks
                            targets={5}
                            clutter={0.15}
                            glow={0}
                            brightness={theme === "light" ? 0.9 : 0.75}
                            gridOpacity={0.7}
                            lineWidth={1}
                            centerX={centerX}
                            centerY={centerY}
                            mouseInteraction={false}
                            intro
                            grain={0}
                            fade={0.35}
                            opacity={theme === "light" ? 0.8 : 0.9}
                            paused={!visible}
                        />
                    </Suspense>
                </LoadGuard>
            ) : (
                fallback
            )}
        </div>
    );
}

/** The still image: range rings and a crosshair in the input-border grey. */
function RadarStatic({ centerX, centerY }: { centerX: number; centerY: number }) {
    return (
        <svg className="mt-radar-static" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <g
                transform={`translate(${centerX * 100} ${centerY * 100})`}
                fill="none"
                stroke="currentColor"
                strokeWidth="0.15"
                vectorEffect="non-scaling-stroke"
            >
                {[9, 18, 27, 36, 45].map((r) => (
                    <circle key={r} r={r} vectorEffect="non-scaling-stroke" />
                ))}
                <path d="M-45 0H45M0 -45V45" vectorEffect="non-scaling-stroke" />
            </g>
        </svg>
    );
}
