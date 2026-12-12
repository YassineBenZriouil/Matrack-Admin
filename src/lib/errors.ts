/** Firebase error codes to French messages for the admin. */
const MESSAGES: Record<string, string> = {
    "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
    "auth/wrong-password": "E-mail ou mot de passe incorrect.",
    "auth/user-not-found": "E-mail ou mot de passe incorrect.",
    "auth/invalid-email": "Adresse e-mail invalide.",
    "auth/user-disabled": "Ce compte est désactivé.",
    "auth/too-many-requests": "Trop de tentatives. Réessayez dans quelques minutes.",
    "auth/network-request-failed": "Réseau indisponible. Vérifiez la connexion.",
    "auth/email-already-in-use": "Un compte existe déjà avec cette adresse e-mail.",
    "auth/weak-password": "Mot de passe trop faible (6 caractères minimum).",
    "auth/missing-password": "Saisissez un mot de passe.",
    "auth/operation-not-allowed":
        "La connexion par e-mail et mot de passe n'est pas activée dans la console Firebase.",
    "permission-denied": "Action refusée par les règles de sécurité Firestore.",
    unavailable: "Service indisponible. Vérifiez la connexion.",
    "deadline-exceeded": "Le serveur met trop de temps à répondre. Réessayez.",
    "not-found": "Document introuvable (il a peut-être été supprimé).",
    "resource-exhausted": "Quota Firebase gratuit dépassé pour aujourd'hui.",
    "failed-precondition":
        "Index Firestore manquant ou en cours de création (firebase deploy --only firestore:indexes).",
    aborted: "Conflit avec une autre modification. Réessayez.",
};

export function errorMessage(err: unknown): string {
    if (err && typeof err === "object" && "code" in err) {
        const code = String((err as { code: unknown }).code);
        const known = MESSAGES[code] ?? MESSAGES[code.replace(/^firestore\//, "")];
        if (known) return known;
        return `Erreur inattendue (${code}).`;
    }
    if (err instanceof Error && err.message) return err.message;
    return "Erreur inattendue.";
}
