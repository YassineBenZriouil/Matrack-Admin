import { type FormEvent, useMemo, useState } from "react";

import type { Role } from "@shared/model";
import { Field, Modal, Notice, PageHeader, TableState, useConfirm } from "../components/ui";
import { useAdmin } from "../lib/auth";
import { formatDate } from "../lib/dates";
import { errorMessage } from "../lib/errors";
import { quote } from "../lib/text";
import {
    createAgent,
    fullName,
    type NewAgent,
    ProfileWriteError,
    sendReset,
    setUserActive,
    setUserRole,
    type UserDoc,
    useLive,
    usersQuery,
    writeAgentProfile,
} from "../lib/data";

const ROLE_LABELS: Record<Role, string> = { admin: "Administrateur", agent: "Agent" };

function isRole(role: unknown): role is Role {
    return role === "admin" || role === "agent";
}

/**
 * The account state as the app and the rules read it: only `active: true`
 * signs in. A profile written before the field existed has no `active` at
 * all; it is not "désactivé" by an admin, it was never activated.
 */
function accountState(u: UserDoc): "active" | "disabled" | "legacy" {
    if (u.active === true) return "active";
    return u.active === false ? "disabled" : "legacy";
}

export function Agents() {
    const { user } = useAdmin();
    const users = useLive<UserDoc>(usersQuery);
    const [creating, setCreating] = useState(false);
    const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
    const [busyUid, setBusyUid] = useState<string | null>(null);
    const [confirmDialog, confirm] = useConfirm();

    const sorted = useMemo(
        () =>
            [...users.items].sort((a, b) =>
                (fullName(a) || a.email || "").localeCompare(fullName(b) || b.email || "", "fr")
            ),
        [users.items]
    );

    const run = async (uid: string, action: () => Promise<void>, ok: string) => {
        setBusyUid(uid);
        setMessage(null);
        try {
            await action();
            setMessage({ tone: "ok", text: ok });
        } catch (err) {
            setMessage({ tone: "error", text: errorMessage(err) });
        } finally {
            setBusyUid(null);
        }
    };

    const changeRole = async (u: UserDoc, role: Role) => {
        if (role === u.role) return;
        if (role === "admin") {
            const ok = await confirm({
                title: "Donner les droits d'administrateur",
                body: `Donner les droits d'administrateur à ${fullName(u) || u.email || "ce compte"} ?`,
                detail:
                    "Ce compte pourra gérer les agents, les véhicules, les locations et les signalements depuis ce panneau. Vous pourrez lui retirer ces droits plus tard.",
                action: "Donner les droits",
            });
            if (!ok) return;
        }
        void run(u.id, () => setUserRole(u.id, role), `Rôle mis à jour : ${ROLE_LABELS[role]}.`);
    };

    const reset = async (u: UserDoc) => {
        const ok = await confirm({
            title: "Réinitialiser le mot de passe",
            body: `Envoyer à ${u.email} un e-mail pour choisir un nouveau mot de passe ?`,
            detail: "Le mot de passe actuel reste valable tant que le lien de l'e-mail n'a pas été utilisé.",
            action: "Envoyer l'e-mail",
        });
        if (!ok) return;
        void run(u.id, () => sendReset(u.email), `E-mail de réinitialisation envoyé à ${u.email}.`);
    };

    return (
        <>
            <PageHeader
                title="Agents"
                subtitle="Comptes qui peuvent se connecter à l'application mobile. Seul un compte actif peut l'utiliser."
                actions={
                    <button type="button" className="button primary" onClick={() => setCreating(true)}>
                        Nouvel agent
                    </button>
                }
            />

            {message ? (
                <Notice tone={message.tone} onClose={() => setMessage(null)}>
                    {message.text}
                </Notice>
            ) : null}

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Nom</th>
                            <th scope="col">E-mail</th>
                            <th scope="col">Rôle</th>
                            <th scope="col">État</th>
                            <th scope="col">Créé le</th>
                            <th scope="col" className="actions-col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((u) => {
                            const self = u.id === user.uid;
                            const busy = busyUid === u.id;
                            const state = accountState(u);
                            const name = fullName(u);
                            return (
                                <tr key={u.id} className={state === "active" ? "" : "row-muted"}>
                                    <td>
                                        {name || "—"}
                                        {self ? <span className="muted small"> (vous)</span> : null}
                                    </td>
                                    <td>{u.email || "—"}</td>
                                    <td>
                                        <select
                                            value={isRole(u.role) ? u.role : ""}
                                            disabled={self || busy}
                                            aria-label={`Rôle de ${name || u.email || "ce compte"}`}
                                            title={self ? "Vous ne pouvez pas changer votre propre rôle." : undefined}
                                            onChange={(e) => {
                                                const role = e.target.value;
                                                if (isRole(role)) void changeRole(u, role);
                                            }}
                                        >
                                            {!isRole(u.role) ? (
                                                <option value="" disabled>
                                                    {u.role ? `${String(u.role)} (inconnu)` : "Sans rôle"}
                                                </option>
                                            ) : null}
                                            <option value="agent">{ROLE_LABELS.agent}</option>
                                            <option value="admin">{ROLE_LABELS.admin}</option>
                                        </select>
                                    </td>
                                    <td>
                                        <span className={state === "active" ? "chip" : "chip chip-muted"}>
                                            {state === "active" ? "Actif" : state === "disabled" ? "Désactivé" : "Inactif"}
                                        </span>
                                        {state === "legacy" ? (
                                            <div className="small muted">Ancienne fiche, à activer</div>
                                        ) : null}
                                    </td>
                                    <td>{formatDate(u.createdAt)}</td>
                                    <td className="actions-col">
                                        <div className="row-actions">
                                            <button
                                                type="button"
                                                className="button small"
                                                disabled={self || busy}
                                                title={self ? "Vous ne pouvez pas vous désactiver vous-même." : undefined}
                                                onClick={() =>
                                                    void run(
                                                        u.id,
                                                        () => setUserActive(u.id, state !== "active"),
                                                        state === "active"
                                                            ? "Compte désactivé."
                                                            : state === "disabled"
                                                              ? "Compte réactivé."
                                                              : "Compte activé."
                                                    )
                                                }
                                            >
                                                {state === "active" ? "Désactiver" : state === "disabled" ? "Réactiver" : "Activer"}
                                            </button>
                                            <button
                                                type="button"
                                                className="button small"
                                                disabled={busy || !u.email}
                                                title={!u.email ? "Ce compte n'a pas d'adresse e-mail." : undefined}
                                                onClick={() => void reset(u)}
                                            >
                                                Réinitialiser le mot de passe
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <TableState
                    loading={users.loading}
                    error={users.error}
                    empty={sorted.length === 0}
                    emptyText={`Aucun compte. Créez le premier agent avec ${quote("Nouvel agent")}.`}
                />
            </div>

            {creating ? (
                <CreateAgent
                    onClose={() => setCreating(false)}
                    onCreated={(email) => {
                        setCreating(false);
                        setMessage({
                            tone: "ok",
                            text: `Agent ${email} créé. Communiquez-lui son mot de passe temporaire. Pour qu'il en choisisse un autre, envoyez-lui l'e-mail ${quote("Réinitialiser le mot de passe")} depuis cette page.`,
                        });
                    }}
                />
            ) : null}
            {confirmDialog}
        </>
    );
}

function CreateAgent({
    onClose,
    onCreated,
}: {
    onClose: () => void;
    onCreated: (email: string) => void;
}) {
    const [form, setForm] = useState<NewAgent>({ email: "", password: "", firstName: "", lastName: "" });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    /** Auth account created but its profile write failed: offer a retry. */
    const [orphan, setOrphan] = useState<ProfileWriteError | null>(null);

    const set = (key: keyof NewAgent) => (e: { target: { value: string } }) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (form.password.length < 6) {
            setError("Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }
        setBusy(true);
        try {
            await createAgent(form);
            onCreated(form.email.trim());
        } catch (err) {
            if (err instanceof ProfileWriteError) setOrphan(err);
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const retry = async () => {
        if (!orphan) return;
        setBusy(true);
        setError(null);
        try {
            await writeAgentProfile(orphan.uid, orphan.agent);
            onCreated(orphan.agent.email);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal title="Nouvel agent" onClose={onClose}>
            <form onSubmit={submit} className="stack">
                {error ? <Notice tone="error">{error}</Notice> : null}
                <div className="grid-2">
                    <Field label="Prénom">
                        <input value={form.firstName} onChange={set("firstName")} required disabled={!!orphan} />
                    </Field>
                    <Field label="Nom">
                        <input value={form.lastName} onChange={set("lastName")} required disabled={!!orphan} />
                    </Field>
                </div>
                <Field label="E-mail">
                    <input type="email" value={form.email} onChange={set("email")} required disabled={!!orphan} />
                </Field>
                <Field label="Mot de passe temporaire" hint="6 caractères minimum. À transmettre à l'agent.">
                    <input
                        type="text"
                        autoComplete="off"
                        value={form.password}
                        onChange={set("password")}
                        required
                        disabled={!!orphan}
                    />
                </Field>
                <div className="form-actions">
                    <button type="button" className="button" onClick={onClose}>
                        Annuler
                    </button>
                    {orphan ? (
                        <button type="button" className="button primary" disabled={busy} onClick={() => void retry()}>
                            {busy ? "Enregistrement…" : "Réessayer d'enregistrer la fiche"}
                        </button>
                    ) : (
                        <button type="submit" className="button primary" disabled={busy}>
                            {busy ? "Création…" : "Créer l'agent"}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
}
