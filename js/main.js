import { createMockService, readMockOptions } from "./mock-service.js";
import { createCatalogLoader } from "./catalog-loader.js";
import { requireElement } from "./dom.js";
import { handleCatalogClick } from "./actions.js";
import { DEFAULT_STATE } from "./types/filter-state.js";
import { readFilterState, restoreFilters } from "./filters.js";
import { debounce } from "./debounce.js";
const list = requireElement(document, "#breed-list", HTMLUListElement);
const template = requireElement(document, "#breed-template", HTMLTemplateElement);
const favorites = requireElement(document, "#favorites", HTMLElement);
const count = requireElement(document, "#catalog-count", HTMLDataElement);
const form = requireElement(document, "#catalog-filters", HTMLFormElement);
const panel = requireElement(document, "#catalog-stats", HTMLElement);
const favoriteIds = new Set();
const status = requireElement(document, "#catalog-status", HTMLElement);
const service = createMockService(readMockOptions(location.search));
const { loadCatalog, cancel } = createCatalogLoader(service, {
    list, template, count, form, panel, status, favoriteIds,
});
function applyForm() {
    delayedSearch.cancel();
    void loadCatalog(readFilterState(new FormData(form)));
}
const delayedSearch = debounce(applyForm, 250);
form.addEventListener("input", event => {
    if (event.target instanceof HTMLInputElement && event.target.name === "q") {
        cancel();
        delayedSearch();
    }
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
    void loadCatalog(DEFAULT_STATE);
});
list.addEventListener("click", event => handleCatalogClick(event, list, favorites, favoriteIds));
void loadCatalog(restoreFilters(form, new URLSearchParams(location.search)));
//# sourceMappingURL=main.js.map