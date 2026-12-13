import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// shared/ is the data contract copied from Matrack-Mobile, imported as @shared/...
const sharedDir = fileURLToPath(new URL("./shared", import.meta.url));

// The landing page's captures in public/media/, listed once when the build or
// the dev server starts. src/landing/media.ts shows a capture only when its
// files are listed, and a placeholder frame otherwise.
const mediaDir = new URL("./public/media/", import.meta.url);
const mediaFiles = existsSync(mediaDir)
    ? readdirSync(mediaDir).filter((name) => !name.startsWith(".")).sort()
    : [];

export default defineConfig({
    plugins: [react()],
    define: {
        __MEDIA_FILES__: JSON.stringify(mediaFiles),
    },
    // The Firebase web config is read from VITE_FIREBASE_* in .env (repo root,
    // Vite's default envDir). On Vercel there is no .env: the same names are
    // project env vars, which Vite reads from process.env.
    envPrefix: "VITE_",
    resolve: {
        alias: { "@shared": sharedDir },
    },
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
    },
});
