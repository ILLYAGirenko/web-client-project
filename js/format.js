const dates = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeZone: "UTC" });
const numbers = new Intl.NumberFormat("uk-UA");
const rules = new Intl.PluralRules("uk-UA");
const forms = { one: "порода", few: "породи", many: "порід", other: "породи" };
export function pluralize(count) {
    return `${numbers.format(count)} ${forms[rules.select(count)]}`;
}
export function formatDate(date) {
    return dates.format(new Date(date));
}
export function formatWeight(weight) {
    return `${numbers.format(weight)} кг`;
}
export function buildDetailsUrl(id, base) {
    const url = new URL("./details.html", base);
    url.searchParams.set("id", id);
    return url.href;
}
//# sourceMappingURL=format.js.map