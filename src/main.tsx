import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./style/ybz-tokens.css";
import "./style/mt-tokens.css";
import "./styles.css";
import "./theme/theme";
import { App } from "./App";
import { AuthProvider } from "./lib/auth";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <AuthProvider>
            <App />
        </AuthProvider>
    </StrictMode>
);
