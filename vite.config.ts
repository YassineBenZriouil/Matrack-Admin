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
    // The Firebase SDK alone is most of the bundle; that is expected here.
    build: { chunkSizeWarningLimit: 1200 },
    server: {
        port: 5174,
        fs: { allow: [adminDir, sharedDir] },
    },
});
