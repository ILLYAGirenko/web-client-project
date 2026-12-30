import { DEFAULT_STATE } from "./types/filter-state.js";
import { requireElement } from "./dom.js";
import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
export function readFilterState(data) {
    const category = readText(data, "category");
    const sort = readText(data, "sort");
    return {
        q: readText(data, "q"),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        hypoallergenic: readText(data, "hypoallergenic") === "true",
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function restoreFilters(form, params) {
    const category = params.get("category") ?? "";
    const sort = params.get("sort") ?? "";
    requireElement(form, "#search-input", HTMLInputElement).value = params.get("q") ?? DEFAULT_STATE.q;
    requireElement(form, "#hypoallergenic-filter", HTMLInputElement).checked =
        params.get("hypoallergenic") === "true";
    const group = isCategoryFilter(category) ? category : DEFAULT_STATE.category;
    requireElement(form, `[name="category"][value="${group}"]`, HTMLInputElement).checked = true;
    requireElement(form, "#sort-select", HTMLSelectElement).value = isSortKey(sort) ? sort : DEFAULT_STATE.sort;
    return readFilterState(new FormData(form));
}
export function updateUrl(state) {
    const url = new URL(location.href);
    for (const key of ["q", "category", "hypoallergenic", "sort"]) {
        if (state[key] === DEFAULT_STATE[key])
            url.searchParams.delete(key);
        else
            url.searchParams.set(key, String(state[key]));
    }
    if (url.href !== location.href)
        history.replaceState(history.state, "", url);
}
//# sourceMappingURL=filters.js.map