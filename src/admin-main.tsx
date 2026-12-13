import { StrictMode } from "react";
import type { Root } from "react-dom/client";

import "./style/ybz-tokens.css";
import "./style/mt-tokens.css";
import "./styles.css";
import "./theme/theme";
import { tr } from "./i18n/admin";
import { App } from "./App";
import { AuthProvider } from "./lib/auth";

/** The admin dashboard, served under /admin. main.tsx loads it, with its own styles. */
export function mountAdmin(root: Root) {
    document.title = tr().common.adminTitle;
    root.render(
        <StrictMode>
            <AuthProvider>
                <App />
            </AuthProvider>
        </StrictMode>
    );
}
