import { type FormEvent, useMemo, useState } from "react";

import type { Role } from "@shared/model";
import { Field, Modal, Notice, PageHeader, TableState, useConfirm } from "../components/ui";
import { useI18n } from "../i18n/admin";
import { useAdmin } from "../lib/auth";
import { formatDate } from "../lib/dates";
import { errorMessage } from "../lib/errors";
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

function isRole(role: unknown): role is Role {
    return role === "admin" || role === "agent";
}

/**
 * The account state as the app and the rules read it: only `active: true`
 * signs in. A profile written before the field existed has no `active` at
 * all; it is not disabled by an admin, it was never activated.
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
    const { t, lang } = useI18n();

    const sorted = useMemo(
        () =>
            [...users.items].sort((a, b) =>
                (fullName(a) || a.email || "").localeCompare(fullName(b) || b.email || "", lang)
            ),
        [users.items, lang]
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
                title: t.agents.grantTitle,
                body: t.agents.grantBody(fullName(u) || u.email || t.agents.thisAccount),
                detail: t.agents.grantDetail,
                action: t.agents.grantAction,
            });
            if (!ok) return;
        }
        void run(u.id, () => setUserRole(u.id, role), t.agents.roleUpdated(t.agents.roles[role]));
    };

    const reset = async (u: UserDoc) => {
        const ok = await confirm({
            title: t.agents.resetTitle,
            body: t.agents.resetBody(u.email),
            detail: t.agents.resetDetail,
            action: t.agents.resetAction,
        });
        if (!ok) return;
        void run(u.id, () => sendReset(u.email), t.agents.resetSent(u.email));
    };

    return (
        <>
            <PageHeader
                title={t.nav.agents}
                subtitle={t.agents.subtitle}
                actions={
                    <button type="button" className="button primary" onClick={() => setCreating(true)}>
                        {t.agents.newAgent}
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
                            <th scope="col">{t.agents.name}</th>
                            <th scope="col">{t.common.email}</th>
                            <th scope="col">{t.agents.role}</th>
                            <th scope="col">{t.agents.state}</th>
                            <th scope="col">{t.agents.created}</th>
                            <th scope="col" className="actions-col">{t.common.actions}</th>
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
                                        {self ? <span className="muted small">{t.agents.you}</span> : null}
                                    </td>
                                    <td>{u.email || "—"}</td>
                                    <td>
                                        <select
                                            value={isRole(u.role) ? u.role : ""}
                                            disabled={self || busy}
                                            aria-label={t.agents.roleAria(name || u.email || t.agents.thisAccount)}
                                            title={self ? t.agents.ownRole : undefined}
                                            onChange={(e) => {
                                                const role = e.target.value;
                                                if (isRole(role)) void changeRole(u, role);
                                            }}
                                        >
                                            {!isRole(u.role) ? (
                                                <option value="" disabled>
                                                    {u.role ? t.common.unknownValue(String(u.role)) : t.agents.noRole}
                                                </option>
                                            ) : null}
                                            <option value="agent">{t.agents.roles.agent}</option>
                                            <option value="admin">{t.agents.roles.admin}</option>
                                        </select>
                                    </td>
                                    <td>
                                        <span className={state === "active" ? "chip" : "chip chip-muted"}>
                                            {state === "active"
                                                ? t.agents.stateActive
                                                : state === "disabled"
                                                  ? t.agents.stateDisabled
                                                  : t.agents.stateLegacy}
                                        </span>
                                        {state === "legacy" ? (
                                            <div className="small muted">{t.agents.legacyNote}</div>
                                        ) : null}
                                    </td>
                                    <td>{formatDate(u.createdAt)}</td>
                                    <td className="actions-col">
                                        <div className="row-actions">
                                            <button
                                                type="button"
                                                className="button small"
                                                disabled={self || busy}
                                                title={self ? t.agents.selfDisable : undefined}
                                                onClick={() =>
                                                    void run(
                                                        u.id,
                                                        () => setUserActive(u.id, state !== "active"),
                                                        state === "active"
                                                            ? t.agents.disabledMsg
                                                            : state === "disabled"
                                                              ? t.agents.reenabledMsg
                                                              : t.agents.activatedMsg
                                                    )
                                                }
                                            >
                                                {state === "active"
                                                    ? t.agents.disable
                                                    : state === "disabled"
                                                      ? t.agents.reenable
                                                      : t.agents.activate}
                                            </button>
                                            <button
                                                type="button"
                                                className="button small"
                                                disabled={busy || !u.email}
                                                title={!u.email ? t.agents.noEmail : undefined}
                                                onClick={() => void reset(u)}
                                            >
                                                {t.agents.resetTitle}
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
                    emptyText={t.agents.empty}
                />
            </div>

            {creating ? (
                <CreateAgent
                    onClose={() => setCreating(false)}
                    onCreated={(email) => {
                        setCreating(false);
                        setMessage({
                            tone: "ok",
                            text: t.agents.createdMsg(email),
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
    const { t } = useI18n();

    const set = (key: keyof NewAgent) => (e: { target: { value: string } }) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (form.password.length < 6) {
            setError(t.agents.passwordShort);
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
        <Modal title={t.agents.newAgent} onClose={onClose}>
            <form onSubmit={submit} className="stack">
                {error ? <Notice tone="error">{error}</Notice> : null}
                <div className="grid-2">
                    <Field label={t.agents.firstName}>
                        <input value={form.firstName} onChange={set("firstName")} required disabled={!!orphan} />
                    </Field>
                    <Field label={t.agents.lastName}>
                        <input value={form.lastName} onChange={set("lastName")} required disabled={!!orphan} />
                    </Field>
                </div>
                <Field label={t.common.email}>
                    <input type="email" value={form.email} onChange={set("email")} required disabled={!!orphan} />
                </Field>
                <Field label={t.agents.tempPassword} hint={t.agents.tempHint}>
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
                        {t.common.cancel}
                    </button>
                    {orphan ? (
                        <button type="button" className="button primary" disabled={busy} onClick={() => void retry()}>
                            {busy ? t.common.saving : t.agents.retry}
                        </button>
                    ) : (
                        <button type="submit" className="button primary" disabled={busy}>
                            {busy ? t.agents.creating : t.agents.create}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
}
