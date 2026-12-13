import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

import { DEMO, DEMO_ADMIN_UID, demoState } from "./demo";
import { auth, db } from "./firebase";
import type { UserDoc } from "./data";

type AuthState =
    /** Firebase is restoring the session, or the profile is being checked. */
    | { status: "checking" }
    | { status: "signedOut" }
    | { status: "admin"; user: User; profile: UserDoc };

type AuthContextValue = {
    state: AuthState;
    /** Why the last sign-in was refused; the login page words it in the UI language. */
    refusal: Refusal | null;
    login(email: string, password: string): Promise<void>;
    logout(): Promise<void>;
};

export type Refusal =
    | { kind: "notAdmin" | "disabled" | "noProfile" }
    | { kind: "checkFailed"; error: unknown };

const AuthContext = createContext<AuthContextValue | null>(null);

function FirebaseAuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ status: "checking" });
    const [refusal, setRefusal] = useState<Refusal | null>(null);

    useEffect(() => {
        let stopProfile: (() => void) | null = null;

        const refuse = (reason: Refusal) => {
            setRefusal(reason);
            setState({ status: "signedOut" });
            void signOut(auth);
        };

        const stopAuth = onAuthStateChanged(auth, (user) => {
            stopProfile?.();
            stopProfile = null;
            if (!user) {
                setState({ status: "signedOut" });
                return;
            }
            setState({ status: "checking" });
            // Watch the admin's own profile: being demoted or disabled signs
            // them out at once, not only at the next login.
            stopProfile = onSnapshot(
                doc(db, "users", user.uid),
                (snap) => {
                    // Ignore late events from a session that has ended.
                    if (auth.currentUser?.uid !== user.uid) return;
                    if (!snap.exists()) return refuse({ kind: "noProfile" });
                    const profile = { ...snap.data(), id: snap.id } as UserDoc;
                    if (profile.role !== "admin") return refuse({ kind: "notAdmin" });
                    if (profile.active !== true) return refuse({ kind: "disabled" });
                    setState({ status: "admin", user, profile });
                },
                (err) => {
                    if (auth.currentUser?.uid !== user.uid) return;
                    refuse({ kind: "checkFailed", error: err });
                }
            );
        });

        return () => {
            stopProfile?.();
            stopAuth();
        };
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setRefusal(null);
        await signInWithEmailAndPassword(auth, email.trim(), password);
    }, []);

    const logout = useCallback(async () => {
        setRefusal(null);
        await signOut(auth);
    }, []);

    return (
        <AuthContext.Provider value={{ state, refusal, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

/** Demo mode: signed in as a made-up admin; any e-mail and password work. */
function DemoAuthProvider({ children }: { children: ReactNode }) {
    const signedIn = useCallback((): AuthState => {
        const profile = demoState().users.find((u) => u.id === DEMO_ADMIN_UID);
        if (!profile) throw new Error("Demo fixtures have no demo admin");
        const user = {
            uid: profile.id,
            email: profile.email,
            displayName: [profile.firstName, profile.lastName].filter(Boolean).join(" "),
            emailVerified: true,
            isAnonymous: false,
        } as unknown as User;
        return { status: "admin", user, profile };
    }, []);
    const [state, setState] = useState<AuthState>(signedIn);

    const login = useCallback(async () => setState(signedIn()), [signedIn]);
    const logout = useCallback(async () => setState({ status: "signedOut" }), []);

    return (
        <AuthContext.Provider value={{ state, refusal: null, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const AuthProvider = DEMO ? DemoAuthProvider : FirebaseAuthProvider;

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth outside AuthProvider");
    return ctx;
}

/** The signed-in admin. Only call under the admin-only routes. */
export function useAdmin(): { user: User; profile: UserDoc } {
    const { state } = useAuth();
    if (state.status !== "admin") throw new Error("useAdmin without an admin session");
    return state;
}
