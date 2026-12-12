import { type FormEvent, useState } from "react";
import { Navigate } from "react-router";

import { Field, Notice } from "../components/ui";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/errors";

export function Login() {
    const { state, refusal, login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (state.status === "admin") return <Navigate to="/" replace />;

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setBusy(true);
        try {
            await login(email, password);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Mattrak</h1>
                <p className="muted">Administration de la flotte</p>

                <form onSubmit={submit} className="stack">
                    {error ? <Notice tone="error">{error}</Notice> : null}
                    {!error && refusal ? <Notice tone="error">{refusal}</Notice> : null}
                    <Field label="E-mail">
                        <input
                            type="email"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </Field>
                    <Field label="Mot de passe">
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Field>
                    <button type="submit" className="button primary" disabled={busy || state.status === "checking"}>
                        {busy ? "Connexion…" : "Se connecter"}
                    </button>
                </form>

                <details className="first-admin">
                    <summary>Premier administrateur</summary>
                    <p>
                        Il n'y a pas d'inscription. Le premier administrateur se crée à la main dans
                        la console Firebase :
                    </p>
                    <ol>
                        <li>
                            Authentication : ajoutez un utilisateur (e-mail et mot de passe) et copiez
                            son UID.
                        </li>
                        <li>
                            Firestore : créez le document <code>users/&lt;UID&gt;</code> avec{" "}
                            <code>email</code>, <code>firstName</code>, <code>lastName</code>,{" "}
                            <code>role: "admin"</code>, <code>active: true</code> et{" "}
                            <code>createdAt</code> (horodatage).
                        </li>
                    </ol>
                    <p>Les comptes suivants se créent depuis la page Agents.</p>
                </details>
            </div>
        </div>
    );
}
