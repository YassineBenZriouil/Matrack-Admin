const plurals = new Intl.PluralRules("fr-FR");
const numbers = new Intl.NumberFormat("fr-FR");

/** "1 véhicule", "0 véhicule", "3 véhicules": French plural rules (0 and 1 take the singular). */
export function count(n: number, one: string, many: string): string {
    return `${numbers.format(n)} ${plurals.select(n) === "one" ? one : many}`;
}

/** French guillemets around text, with the non-breaking spaces that keep them on its line. */
export function quote(text: string): string {
    return `\u00ab\u00a0${text}\u00a0\u00bb`;
}
