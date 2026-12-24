import { type FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router";

import { plateForDisplay } from "@shared/model";
import { IconMark } from "../components/icons";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { RadarBackground } from "../components/reactbits/Radar/RadarBackground";
import { ThemeSwitch } from "../components/ThemeSwitch";
import { Field, Notice, StatusBadge } from "../components/ui";
import { useI18n } from "../i18n/admin";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/errors";

export function Login() {
    const { state, refusal, login } = useAuth();
    const { t } = useI18n();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        document.title = t.login.pageTitle;
    }, [t]);

    if (state.status === "admin") return <Navigate to="/" replace />;

    const refusalText = !refusal
        ? null
        : refusal.kind === "checkFailed"
          ? t.auth.checkFailed(errorMessage(refusal.error))
          : t.auth[refusal.kind];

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
                    <h1>{t.login.heroTitle}</h1>
                    <p>{t.login.heroBody}</p>
                    <div className="plate-sample" aria-hidden="true">
                        <span className="plate">{plateForDisplay("12345-ب-6")}</span>
                        <StatusBadge status="Overdue" />
                    </div>
                </div>
            </section>

            <main className="login-panel">
                <div className="login-top">
                    <LanguageSwitch compact />
                    <ThemeSwitch compact />
                </div>

                <div className="login-form-wrap">
                    <h2>{t.login.heading}</h2>
                    <p className="login-lead">{t.login.lead}</p>

                    <form onSubmit={submit} className="stack login-form">
                        {error ? <Notice tone="error">{error}</Notice> : null}
                        {!error && refusalText ? <Notice tone="error">{refusalText}</Notice> : null}
                        <Field label={t.common.email}>
                            <input
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </Field>
                        <Field label={t.login.password}>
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
                            {busy ? t.login.submitting : t.login.submit}
                        </button>
                    </form>

                    <p className="contact-line">
                        {t.login.contactQuestion} <a href="https://yassine.benzriouil.com">{t.login.contactLink}</a>.
                    </p>
                </div>

                <p className="credit">
                    {t.common.designedBy} <a href="https://yassine.benzriouil.com">Yassine Ben Zriouil</a>
                </p>
            </main>
        </div>
    );
}
