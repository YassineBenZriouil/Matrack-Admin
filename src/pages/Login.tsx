import { type FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router";

import { plateForDisplay } from "@shared/model";
import { IconChevronRight, IconMark } from "../components/icons";
import { RadarBackground } from "../components/reactbits/Radar/RadarBackground";
import { ThemeSwitch } from "../components/ThemeSwitch";
import { Field, Notice, StatusBadge } from "../components/ui";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/errors";

export function Login() {
    const { state, refusal, login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        document.title = "Connexion · Mattrak";
    }, []);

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
        <div className="login">
            <section className="login-hero">
                <RadarBackground />
                <div className="brand">
                    <IconMark size={18} />
                    <span className="brand-name">Mattrak</span>
                    <span className="brand-role">Admin</span>
                </div>
                <div className="login-hero-copy">
                    <h1>Chaque plaque, son statut.</h1>
                    <p>
                        Le panneau d'administration de la flotte : véhicules, locations, agents et signalements, en
                        direct. Les agents scannent les plaques sur le terrain, vous réglez les statuts ici.
                    </p>
                    <div className="plate-sample" aria-hidden="true">
                        <span className="plate">{plateForDisplay("12345-ب-6")}</span>
                        <StatusBadge status="Overdue" />
                    </div>
                </div>
            </section>

            <main className="login-panel">
                <div className="login-top">
                    <ThemeSwitch compact />
                </div>

                <div className="login-form-wrap">
                    <h2>Connexion</h2>
                    <p className="login-lead">Réservé aux administrateurs de l'entreprise.</p>

                    <form onSubmit={submit} className="stack login-form">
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
                        <button
                            type="submit"
                            className="button primary block"
                            disabled={busy || state.status === "checking"}
                        >
                            {busy ? "Connexion…" : "Se connecter"}
                        </button>
                    </form>

                    <details className="first-admin">
                        <summary>
                            <IconChevronRight size={14} />
                            Premier administrateur
                        </summary>
                        <p>
                            Il n'y a pas d'inscription. Le premier administrateur se crée à la main dans la console
                            Firebase :
                        </p>
                        <ol>
                            <li>
                                Authentication : ajoutez un utilisateur (e-mail et mot de passe) et copiez son UID.
                            </li>
                            <li>
                                Firestore : créez le document <code>users/&lt;UID&gt;</code> avec <code>email</code>,{" "}
                                <code>firstName</code>, <code>lastName</code>, <code>role: "admin"</code>,{" "}
                                <code>active: true</code> et <code>createdAt</code> (horodatage).
                            </li>
                        </ol>
                        <p>Les comptes suivants se créent depuis la page Agents.</p>
                    </details>
                </div>

                <p className="credit">
                    Conçu par <a href="https://ybz.vercel.app">Yassine Ben Zriouil</a>
                </p>
            </main>
        </div>
    );
}
