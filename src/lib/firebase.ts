import { type FirebaseApp, type FirebaseOptions, getApp, getApps, initializeApp } from "firebase/app";
import {
    type Auth,
    getAuth,
    inMemoryPersistence,
    initializeAuth,
} from "firebase/auth";
import { type Firestore, getFirestore } from "firebase/firestore";

import { getLang } from "../i18n/core";
import { DEMO } from "./demo";

// The same Firebase project as the mobile app, configured by the six
// VITE_FIREBASE_* values: from .env at the repo root (see .env.example), or
// from the environment when there is no .env (Vercel project env vars, which
// Vite reads from process.env). These are public web identifiers inlined into
// the bundle, not secrets: access is enforced by the Firestore rules
// (firestore.rules in Matrack-Mobile).
function env(name: keyof ImportMetaEnv): string {
    const value = import.meta.env[name];
    if (!value) {
        throw new Error(`${name} manquant : copiez .env.example en .env à la racine du dépôt.`);
    }
    return value;
}

function readConfig(): FirebaseOptions {
    return {
        apiKey: env("VITE_FIREBASE_API_KEY"),
        authDomain: env("VITE_FIREBASE_AUTH_DOMAIN"),
        projectId: env("VITE_FIREBASE_PROJECT_ID"),
        storageBucket: env("VITE_FIREBASE_STORAGE_BUCKET"),
        messagingSenderId: env("VITE_FIREBASE_MESSAGING_SENDER_ID"),
        appId: env("VITE_FIREBASE_APP_ID"),
    };
}

const PRIMARY = "[DEFAULT]";
const SECONDARY = "secondary";

let config: FirebaseOptions | null = null;

function getOrInit(name: string): FirebaseApp {
    if (getApps().some((a) => a.name === name)) return getApp(name);
    config ??= readConfig();
    return initializeApp(config, name);
}

const INSPECTED = new Set(["$$typeof", "then", "toJSON", "constructor", "prototype"]);

/**
 * In demo mode Firebase is never initialized (no .env needed). The exports
 * are then placeholders that throw if anything still reaches for them.
 */
function disabledInDemo<T extends object>(name: string): T {
    return new Proxy({} as T, {
        get(_target, prop) {
            if (typeof prop === "symbol" || INSPECTED.has(prop)) return undefined;
            throw new Error(`Firebase ${name}.${String(prop)} utilisé en mode démo (VITE_DEMO=1).`);
        },
    });
}

function init(): { app: FirebaseApp; auth: Auth; db: Firestore } {
    const app = getOrInit(PRIMARY);
    const auth = getAuth(app);
    // Firebase e-mails (password resets) follow the UI language; data.ts sets it again at send time.
    auth.languageCode = getLang();
    return { app, auth, db: getFirestore(app) };
}

const firebase = DEMO
    ? {
          app: disabledInDemo<FirebaseApp>("app"),
          auth: disabledInDemo<Auth>("auth"),
          db: disabledInDemo<Firestore>("db"),
      }
    : init();

export const app: FirebaseApp = firebase.app;
export const auth: Auth = firebase.auth;
export const db: Firestore = firebase.db;

let secondaryAuth: Auth | null = null;

/**
 * A second Firebase app used only to create agent accounts. Creating a user
 * signs that user in on the auth instance used, so doing it here leaves the
 * admin's own session (on the primary app) untouched. No Cloud Function needed.
 */
export function getSecondaryAuth(): Auth {
    if (DEMO) throw new Error("getSecondaryAuth() utilisé en mode démo.");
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
