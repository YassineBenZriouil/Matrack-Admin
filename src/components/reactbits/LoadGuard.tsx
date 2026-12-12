import { Component, type ReactNode } from "react";

/** A failed chunk load (offline, stale deploy) shows the static fallback instead of crashing the page. */
export class LoadGuard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}
