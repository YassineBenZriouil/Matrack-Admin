import { type ReactNode, useEffect, useRef } from "react";

import { type DisplayStatus, STATUS_LABELS, STATUS_TONES } from "@shared/model";

export function StatusBadge({ status }: { status: DisplayStatus | "Reported" }) {
    return <span className={`badge tone-${STATUS_TONES[status]}`}>{STATUS_LABELS[status]}</span>;
}

export function PageHeader({
    title,
    subtitle,
    actions,
}: {
    title: string;
    subtitle?: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <header className="page-header">
            <div>
                <h1>{title}</h1>
                {subtitle ? <p className="muted">{subtitle}</p> : null}
            </div>
            {actions ? <div className="page-actions">{actions}</div> : null}
        </header>
    );
}

export function Notice({
    tone,
    children,
    onClose,
}: {
    tone: "error" | "info" | "warn" | "ok";
    children: ReactNode;
    onClose?: () => void;
}) {
    return (
        <div className={`notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>
            <div>{children}</div>
            {onClose ? (
                <button type="button" className="link-button" onClick={onClose}>
                    Fermer
                </button>
            ) : null}
        </div>
    );
}

export function Modal({
    title,
    onClose,
    children,
}: {
    title: string;
    onClose: () => void;
    children: ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    // Pages pass a new onClose on every render (live data re-renders them):
    // keep it in a ref so the effects below run once, on open.
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const first = ref.current?.querySelector<HTMLElement>("input, select, textarea");
        first?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeRef.current();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
                <div className="modal-head">
                    <h2>{title}</h2>
                    <button type="button" className="link-button" onClick={onClose}>
                        Fermer
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function Field({
    label,
    hint,
    children,
}: {
    label: string;
    hint?: ReactNode;
    children: ReactNode;
}) {
    return (
        <label className="field">
            <span className="field-label">{label}</span>
            {children}
            {hint ? <span className="field-hint">{hint}</span> : null}
        </label>
    );
}

export function Tabs<K extends string>({
    value,
    options,
    onChange,
}: {
    value: K;
    options: Array<{ key: K; label: string; count?: number }>;
    onChange: (key: K) => void;
}) {
    return (
        <div className="tabs" role="tablist">
            {options.map((o) => (
                <button
                    key={o.key}
                    type="button"
                    role="tab"
                    aria-selected={value === o.key}
                    className={value === o.key ? "tab active" : "tab"}
                    onClick={() => onChange(o.key)}
                >
                    {o.label}
                    {o.count !== undefined ? <span className="tab-count">{o.count}</span> : null}
                </button>
            ))}
        </div>
    );
}

/** Loading / error / empty states for a table. */
export function TableState({
    loading,
    error,
    empty,
    emptyText,
}: {
    loading: boolean;
    error: string | null;
    empty: boolean;
    emptyText: string;
}) {
    if (error) return <Notice tone="error">{error}</Notice>;
    if (loading) return <p className="muted table-state">Chargement…</p>;
    if (empty) return <p className="muted table-state">{emptyText}</p>;
    return null;
}
