export const DEFAULT_STATE = Object.freeze({
    q: "",
    category: "",
    hypoallergenic: false,
    sort: "name-asc",
});
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        q: data.get("q"),
        category: data.get("category"),
        hypoallergenic: data.has("hypoallergenic"),
        sort: data.get("sort"),
    };
}
export function restoreFilters(form, params) {
    const fields = form.elements;
    fields.q.value = params.get("q") ?? DEFAULT_STATE.q;
    fields.hypoallergenic.checked = params.get("hypoallergenic") === "true";
    const category = params.get("category");
    fields.category.value = Array.from(fields.category).some(input => input.value === category)
        ? category : DEFAULT_STATE.category;
    const sort = params.get("sort");
    fields.sort.value = Array.from(fields.sort.options).some(option => option.value === sort)
        ? sort : DEFAULT_STATE.sort;
    return readFilterState(form);
}
export function updateUrl(state) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(state)) {
        if (value === DEFAULT_STATE[key])
            url.searchParams.delete(key);
        else
            url.searchParams.set(key, value);
    }
    if (url.href !== location.href)
        history.replaceState(history.state, "", url);
}
//# sourceMappingURL=filters.js.map