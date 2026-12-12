import { getApp, getApps, initializeApp } from "firebase/app";
import {
    type Auth,
    getAuth,
    inMemoryPersistence,
    initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Same Firebase project as the mobile app, read from the repo-root .env (the
// EXPO_PUBLIC_FIREBASE_* values the app uses; see ../.env.example). These are
// public web identifiers inlined into the bundle, not secrets: access is
// enforced by firestore.rules.
function env(name: keyof ImportMetaEnv): string {
    const value = import.meta.env[name];
    if (!value) {
        throw new Error(`${name} manquant : copiez .env.example en .env à la racine du dépôt.`);
    }
    return value;
}

export const firebaseConfig = {
    apiKey: env("EXPO_PUBLIC_FIREBASE_API_KEY"),
    authDomain: env("EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN"),
    projectId: env("EXPO_PUBLIC_FIREBASE_PROJECT_ID"),
    storageBucket: env("EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: env("EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"),
    appId: env("EXPO_PUBLIC_FIREBASE_APP_ID"),
};

const PRIMARY = "[DEFAULT]";
const SECONDARY = "secondary";

function getOrInit(name: string) {
    return getApps().some((a) => a.name === name)
        ? getApp(name)
        : initializeApp(firebaseConfig, name);
}

export const app = getOrInit(PRIMARY);
export const auth = getAuth(app);
auth.languageCode = "fr";
export const db = getFirestore(app);

let secondaryAuth: Auth | null = null;

/**
 * A second Firebase app used only to create agent accounts. Creating a user
 * signs that user in on the auth instance used, so doing it here leaves the
 * admin's own session (on the primary app) untouched. No Cloud Function needed.
 */
export function getSecondaryAuth(): Auth {
    if (secondaryAuth) return secondaryAuth;
    const secondary = getOrInit(SECONDARY);
    try {
        secondaryAuth = initializeAuth(secondary, { persistence: inMemoryPersistence });
    } catch {
        // already initialized (hot reload)
        secondaryAuth = getAuth(secondary);
    }
    return secondaryAuth;
}
