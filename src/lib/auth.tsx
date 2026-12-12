import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

import { errorMessage } from "./errors";
import { auth, db } from "./firebase";
import type { UserDoc } from "./data";

type AuthState =
    /** Firebase is restoring the session, or the profile is being checked. */
    | { status: "checking" }
    | { status: "signedOut" }
    | { status: "admin"; user: User; profile: UserDoc };

type AuthContextValue = {
    state: AuthState;
    /** Why the last sign-in was refused, in French. */
    refusal: string | null;
    login(email: string, password: string): Promise<void>;
    logout(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const NOT_ADMIN = "Ce compte n'a pas accès au panneau d'administration.";
const DISABLED = "Ce compte administrateur est désactivé.";
const NO_PROFILE =
    "Aucune fiche utilisateur pour ce compte. Créez le document users/{uid} dans la console Firebase.";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ status: "checking" });
    const [refusal, setRefusal] = useState<string | null>(null);

    useEffect(() => {
        let stopProfile: (() => void) | null = null;

        const refuse = (message: string) => {
            setRefusal(message);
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
                    if (!snap.exists()) return refuse(NO_PROFILE);
                    const profile = { ...snap.data(), id: snap.id } as UserDoc;
                    if (profile.role !== "admin") return refuse(NOT_ADMIN);
                    if (profile.active !== true) return refuse(DISABLED);
                    setState({ status: "admin", user, profile });
                },
                (err) => {
                    if (auth.currentUser?.uid !== user.uid) return;
                    refuse(`Impossible de vérifier ce compte : ${errorMessage(err)}`);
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
