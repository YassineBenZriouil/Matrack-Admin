import {
    cloneElement,
    type KeyboardEvent as ReactKeyboardEvent,
    type ReactElement,
    type ReactNode,
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";

import { type DisplayStatus, STATUS_TONES } from "@shared/model";
import { useI18n } from "../i18n/admin";
import { IconAlert, IconCheck, IconClose, IconInfo, IconSearch } from "./icons";

type BadgeStatus = DisplayStatus | "Reported";

/**
 * Status as a tinted pill: the one colour exception (style/mt-tokens.css).
 * A missing or unknown status (an old or hand-edited document) shows as a
 * grey pill with what is stored, never as an empty pill.
 */
export function StatusBadge({ status }: { status: BadgeStatus | null | undefined }) {
    const { t } = useI18n();
    const known = status && Object.hasOwn(STATUS_TONES, status) ? status : null;
    const label = known ? t.status[known] : status ? String(status) : t.common.noStatus;
    return <span className={`badge tone-${known ? STATUS_TONES[known] : "neutral"}`}>{label}</span>;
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

const NOTICE_ICONS = { error: IconAlert, warn: IconAlert, info: IconInfo, ok: IconCheck } as const;

/** Inline message. Monochrome; an error has the red edge, a warning a strong edge. */
export function Notice({
    tone,
    children,
    onClose,
}: {
    tone: "error" | "info" | "warn" | "ok";
    children: ReactNode;
    onClose?: () => void;
}) {
    const Icon = NOTICE_ICONS[tone];
    const { t } = useI18n();
    return (
        <div className={`notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>
            <Icon size={16} />
            <div className="notice-body">{children}</div>
            {onClose ? (
                <button type="button" className="link-button" onClick={onClose}>
                    {t.common.close}
                </button>
            ) : null}
        </div>
    );
}

/* ------------------------------------------------------- floating layers */

let scrollLocks = 0;

/** Lock page scrolling while a dialog or the More sheet is open. Returns the unlock. */
export function lockScroll(): () => void {
    scrollLocks += 1;
    document.documentElement.classList.add("scroll-locked");
    let released = false;
    return () => {
        if (released) return;
        released = true;
        scrollLocks -= 1;
        if (scrollLocks === 0) document.documentElement.classList.remove("scroll-locked");
    };
}

const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keep Tab and Shift+Tab inside `container`. */
export function trapTab(e: KeyboardEvent, container: HTMLElement): void {
    const items = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null || el === document.activeElement
    );
    if (items.length === 0) {
        e.preventDefault();
        return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !container.contains(active))) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && (active === last || !container.contains(active))) {
        e.preventDefault();
        first.focus();
    }
}

/** Open layers, bottom first. Everything under the top one is inert. */
const layers: HTMLElement[] = [];

function syncLayers(): void {
    document.getElementById("root")?.toggleAttribute("inert", layers.length > 0);
    layers.forEach((el, i) => el.toggleAttribute("inert", i < layers.length - 1));
}

/**
 * A dialog over the scrim (YBZ dialog): rendered in a portal on <body>, with
 * the page behind it inert and unscrollable. Focus moves in on open (to
 * `initialFocus`, else the first control) and back to the trigger on close;
 * Tab stays inside; Escape, and a click that starts and ends on the scrim,
 * dismiss it.
 */
function Layer({
    role,
    labelledBy,
    describedBy,
    initialFocus,
    onDismiss,
    className,
    children,
}: {
    role: "dialog" | "alertdialog";
    labelledBy: string;
    describedBy?: string;
    initialFocus?: string;
    onDismiss: () => void;
    className: string;
    children: ReactNode;
}) {
    const overlayRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const pressedScrim = useRef(false);
    // Pages pass a new onDismiss on every render (live data re-renders them):
    // keep the latest in a ref so the effect below runs once, on open.
    const dismissRef = useRef(onDismiss);
    const focusRef = useRef(initialFocus);
    useEffect(() => {
        dismissRef.current = onDismiss;
    }, [onDismiss]);

    useEffect(() => {
        const overlay = overlayRef.current;
        const panel = panelRef.current;
        if (!overlay || !panel) return;
        const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        layers.push(overlay);
        syncLayers();
        const unlock = lockScroll();

        const wanted = focusRef.current ? panel.querySelector<HTMLElement>(focusRef.current) : null;
        (wanted ?? panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel).focus();

        const onKey = (e: KeyboardEvent) => {
            if (layers[layers.length - 1] !== overlay) return;
            if (e.key === "Escape") {
                e.preventDefault();
                dismissRef.current();
            } else if (e.key === "Tab") {
                trapTab(e, panel);
            }
        };
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            layers.splice(layers.indexOf(overlay), 1);
            syncLayers();
            unlock();
            if (trigger?.isConnected) trigger.focus();
        };
    }, []);

    return createPortal(
        <div
            ref={overlayRef}
            className="overlay"
            onMouseDown={(e) => {
                pressedScrim.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
                if (pressedScrim.current && e.target === e.currentTarget) dismissRef.current();
                pressedScrim.current = false;
            }}
        >
            <div
                ref={panelRef}
                className={className}
                role={role}
                aria-modal="true"
                aria-labelledby={labelledBy}
                aria-describedby={describedBy}
                tabIndex={-1}
            >
                {children}
            </div>
        </div>,
        document.body
    );
}

/** A form dialog with a title and a close button. Focus starts on the first field. */
export function Modal({
    title,
    onClose,
    children,
}: {
    title: string;
    onClose: () => void;
    children: ReactNode;
}) {
    const titleId = useId();
    const { t } = useI18n();
    return (
        <Layer
            role="dialog"
            labelledBy={titleId}
            initialFocus="input:not([disabled]), select:not([disabled]), textarea:not([disabled])"
            onDismiss={onClose}
            className="modal"
        >
            <div className="modal-head">
                <h2 id={titleId}>{title}</h2>
                <button type="button" className="icon-button" onClick={onClose} aria-label={t.common.close} title={t.common.close}>
                    <IconClose size={14} />
                </button>
            </div>
            {children}
        </Layer>
    );
}

export type ConfirmRequest = {
    /** Names the action: "Supprimer le véhicule". */
    title: string;
    /** What will happen, as a question: "Supprimer le véhicule 1234 KLM ?" */
    body: ReactNode;
    /** The consequence, and that it can't be undone when it can't. */
    detail?: ReactNode;
    /** The button label; repeats the verb ("Supprimer"), never "OK". */
    action: string;
    /** An irreversible destructive action: outlined in the error red. */
    danger?: boolean;
};

/** YBZ confirm sheet: Cancel (focused, the default) and the action. */
function ConfirmDialog({
    title,
    body,
    detail,
    action,
    danger = false,
    onCancel,
    onConfirm,
}: ConfirmRequest & { onCancel: () => void; onConfirm: () => void }) {
    const titleId = useId();
    const bodyId = useId();
    const { t } = useI18n();
    return (
        <Layer
            role="alertdialog"
            labelledBy={titleId}
            describedBy={bodyId}
            initialFocus="[data-cancel]"
            onDismiss={onCancel}
            className="modal modal-confirm"
        >
            <h2 id={titleId} className="modal-title">
                {title}
            </h2>
            <div id={bodyId} className="confirm-body">
                <p className="confirm-text">{body}</p>
                {detail ? <p className="confirm-detail">{detail}</p> : null}
            </div>
            <div className="form-actions">
                <button type="button" className="button" data-cancel onClick={onCancel}>
                    {t.common.cancel}
                </button>
                <button type="button" className={danger ? "button danger" : "button primary"} onClick={onConfirm}>
                    {action}
                </button>
            </div>
        </Layer>
    );
}

/**
 * In-page confirmation instead of window.confirm. Render `dialog` once in the
 * page; `confirm(request)` opens it and resolves true when the action is
 * chosen, false on Cancel, Escape or a click on the scrim.
 */
export function useConfirm(): [dialog: ReactNode, confirm: (request: ConfirmRequest) => Promise<boolean>] {
    const [pending, setPending] = useState<{
        request: ConfirmRequest;
        resolve: (ok: boolean) => void;
    } | null>(null);
    const confirm = useCallback(
        (request: ConfirmRequest) => new Promise<boolean>((resolve) => setPending({ request, resolve })),
        []
    );
    const settle = (ok: boolean) => {
        pending?.resolve(ok);
        setPending(null);
    };
    const dialog = pending ? (
        <ConfirmDialog {...pending.request} onCancel={() => settle(false)} onConfirm={() => settle(true)} />
    ) : null;
    return [dialog, confirm];
}

/* ----------------------------------------------------------------- inputs */

/**
 * A label above one control, tied to it by id, and an optional hint that is
 * the control's description (so it is not read as part of its name).
 */
export function Field({
    label,
    hint,
    children,
}: {
    label: string;
    hint?: ReactNode;
    children: ReactElement<{ id?: string; "aria-describedby"?: string }>;
}) {
    const id = useId();
    const hintId = `${id}-hint`;
    return (
        <div className="field">
            <label className="field-label" htmlFor={id}>
                {label}
            </label>
            {cloneElement(children, { id, "aria-describedby": hint ? hintId : undefined })}
            {hint ? (
                <span id={hintId} className="field-hint">
                    {hint}
                </span>
            ) : null}
        </div>
    );
}

/** Search input with its icon. */
export function SearchField({
    value,
    onChange,
    placeholder,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
}) {
    return (
        <div className="search">
            <IconSearch size={16} />
            <input
                type="search"
                placeholder={placeholder}
                aria-label={placeholder.replace(/…$/, "")}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

/**
 * Arrow keys (and Home / End) move the choice in a radio group, as the
 * WAI-ARIA radio pattern and the YBZ segmented control ask, and focus follows.
 * Use as the group's onKeyDown; its options are its [role="radio"] children.
 */
export function onRadioKeyDown<K>(
    e: ReactKeyboardEvent<HTMLElement>,
    keys: readonly K[],
    current: K,
    select: (key: K) => void
): void {
    const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
    // From the focused option (normally the checked one), else the checked one.
    const focused = radios.indexOf(e.target as HTMLElement);
    const i = focused >= 0 ? focused : Math.max(0, keys.indexOf(current));
    const next =
        e.key === "ArrowRight" || e.key === "ArrowDown"
            ? (i + 1) % keys.length
            : e.key === "ArrowLeft" || e.key === "ArrowUp"
              ? (i - 1 + keys.length) % keys.length
              : e.key === "Home"
                ? 0
                : e.key === "End"
                  ? keys.length - 1
                  : -1;
    if (next < 0) return;
    e.preventDefault();
    select(keys[next]);
    radios[next]?.focus();
}

/** One choice among a few (a table filter): the YBZ segmented track, as a radio group. */
export function Tabs<K extends string>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: K;
    options: Array<{ key: K; label: string; count?: number }>;
    onChange: (key: K) => void;
}) {
    const keys = options.map((o) => o.key);
    const checked = keys.includes(value) ? value : keys[0];
    // YBZ: more than 5 options don't fit a segmented track on a phone, so below
    // 768px (CSS) the track gives way to a native select with the same choices.
    const phoneSelect = options.length > 5;
    return (
        <>
            <div
                className={phoneSelect ? "tabs tabs-wide" : "tabs"}
                role="radiogroup"
                aria-label={label}
                onKeyDown={(e) => onRadioKeyDown(e, keys, value, onChange)}
            >
                {options.map((o) => (
                    <button
                        key={o.key}
                        type="button"
                        role="radio"
                        aria-checked={value === o.key}
                        tabIndex={o.key === checked ? 0 : -1}
                        className={value === o.key ? "tab active" : "tab"}
                        onClick={() => onChange(o.key)}
                    >
                        {o.label}
                        {o.count !== undefined ? <span className="tab-count">{o.count}</span> : null}
                    </button>
                ))}
            </div>
            {phoneSelect ? (
                <select
                    className="tabs-select"
                    aria-label={label}
                    value={checked}
                    onChange={(e) => onChange(e.target.value as K)}
                >
                    {options.map((o) => (
                        <option key={o.key} value={o.key}>
                            {o.count !== undefined ? `${o.label} (${o.count})` : o.label}
                        </option>
                    ))}
                </select>
            ) : null}
        </>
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
    const { t } = useI18n();
    if (error) return <Notice tone="error">{error}</Notice>;
    if (loading) {
        return (
            <p className="muted table-state" aria-live="polite">
                {t.common.loading}
            </p>
        );
    }
    if (empty) return <p className="muted table-state">{emptyText}</p>;
    return null;
}
