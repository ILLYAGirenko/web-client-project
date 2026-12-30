export function readText(data, name) {
    const value = data.get(name);
    return typeof value === "string" ? value : "";
}
export function parseOptionalNumber(value) {
    if (value.trim() === "")
        return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}
//# sourceMappingURL=form-values.js.map