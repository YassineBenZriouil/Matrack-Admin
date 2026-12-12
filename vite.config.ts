import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The panel imports the data contract shared with the mobile app from
// ../shared (outside this package), so alias it and let the dev server read it.
const sharedDir = fileURLToPath(new URL("../shared", import.meta.url));
const adminDir = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
    plugins: [react()],
    // One .env for the app and the panel: the repo-root .env, whose
    // EXPO_PUBLIC_FIREBASE_* values are the (public) Firebase web config.
    envDir: repoRoot,
    envPrefix: ["VITE_", "EXPO_PUBLIC_FIREBASE_"],
    resolve: {
        alias: { "@shared": sharedDir },
    },
    // On Vercel there is no .env file: the same EXPO_PUBLIC_FIREBASE_* names
    // set as project env vars are read from process.env (Vite's loadEnv
    // exposes every process.env key that matches envPrefix).
    build: {
        // Firestore alone is ~500 kB minified; it gets its own chunk.
        chunkSizeWarningLimit: 600,
        rolldownOptions: {
            output: {
                // Vendor chunks (Rolldown's replacement for manualChunks):
                // they change less often than the app code, so they stay
                // cached across deploys.
                codeSplitting: {
                    groups: [
                        {
                            name: "firebase-firestore",
                            test: /node_modules[\\/]@firebase[\\/](firestore|webchannel-wrapper)[\\/]/,
                            priority: 3,
                        },
                        {
                            name: "firebase",
                            test: /node_modules[\\/](@firebase|firebase|idb|tslib)[\\/]/,
                            priority: 2,
                        },
                        {
                            name: "react",
                            test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/,
                            priority: 1,
                        },
                    ],
                },
            },
        },
    },
    server: {
        port: 5174,
        fs: { allow: [adminDir, sharedDir] },
    },
});
