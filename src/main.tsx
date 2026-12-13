import { createRoot } from "react-dom/client";

/**
 * One site, two apps. The landing page lives at / and the admin dashboard
 * under /admin. Each is a separate chunk with its own global styles, so only
 * one of them is ever loaded in a page; links between them are plain <a>
 * (a full page load), never client-side navigation.
 */
const ADMIN_BASE = "/admin";

const element = document.getElementById("root");
if (!element) throw new Error("#root is missing from index.html");
const root = createRoot(element);

const path = window.location.pathname;
if (path === ADMIN_BASE || path.startsWith(`${ADMIN_BASE}/`)) {
    void import("./admin-main").then(({ mountAdmin }) => mountAdmin(root));
} else {
    void import("./landing/main").then(({ mountLanding }) => mountLanding(root));
}
