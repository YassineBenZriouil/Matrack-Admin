import { type AdminDict, tr } from "../i18n/admin";

function known(t: AdminDict, code: string): string | null {
    return Object.hasOwn(t.errors, code) ? t.errors[code as keyof AdminDict["errors"]] : null;
}

/** Firebase error codes to messages for the admin, in the current language (src/i18n/admin.ts). */
export function errorMessage(err: unknown): string {
    const t = tr();
    if (err && typeof err === "object" && "code" in err) {
        const code = String((err as { code: unknown }).code);
        const message = known(t, code) ?? known(t, code.replace(/^firestore\//, ""));
        if (message) return message;
        return t.fail.unexpected(code);
    }
    if (err instanceof Error && err.message) return err.message;
    return t.fail.unexpectedPlain;
}
