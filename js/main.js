import { breeds } from "./data.js";
import { requireElement } from "./dom.js";
import { renderCatalog } from "./catalog.js";
import { handleCatalogClick } from "./actions.js";
import { applyFilters } from "./collection.js";
import { DEFAULT_STATE } from "./types/filter-state.js";
import { readFilterState, restoreFilters, updateUrl } from "./filters.js";
import { debounce } from "./debounce.js";
import { renderStats } from "./stats.js";
const list = requireElement(document, "#breed-list", HTMLUListElement);
const template = requireElement(document, "#breed-template", HTMLTemplateElement);
const favorites = requireElement(document, "#favorites", HTMLElement);
const count = requireElement(document, "#catalog-count", HTMLDataElement);
const form = requireElement(document, "#catalog-filters", HTMLFormElement);
const panel = requireElement(document, "#catalog-stats", HTMLElement);
const favoriteIds = new Set();
let state = restoreFilters(form, new URLSearchParams(location.search));
function updatePage() {
    const items = applyFilters(breeds, state);
    const category = requireElement(form, "#size-" + (state.category || "all"), HTMLInputElement);
    count.value = String(renderCatalog(items, list, template, {
        query: state.q,
        category: category.labels?.[0]?.textContent ?? "",
        hasData: breeds.length > 0,
        favoriteIds,
    }));
    count.textContent = count.value;
    renderStats(panel, items);
    updateUrl(state);
}
function applyForm() {
    delayedSearch.cancel();
    state = readFilterState(new FormData(form));
    updatePage();
}
const delayedSearch = debounce(applyForm, 250);
form.addEventListener("input", event => {
    if (event.target instanceof HTMLInputElement && event.target.name === "q")
        delayedSearch();
});
form.addEventListener("change", event => {
    if ((event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) &&
        event.target.name !== "q")
        applyForm();
});
form.addEventListener("submit", event => {
    event.preventDefault();
    applyForm();
});
form.addEventListener("reset", () => {
    delayedSearch.cancel();
    if (list.contains(document.activeElement))
        requireElement(form, "#search-input", HTMLInputElement).focus();
    state = DEFAULT_STATE;
    updatePage();
});
list.addEventListener("click", event => handleCatalogClick(event, list, favorites, favoriteIds));
updatePage();
//# sourceMappingURL=main.js.map