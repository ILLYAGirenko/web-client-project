import { createService } from "./create-service.js";
import { createCatalogLoader } from "./catalog-loader.js";
import { requireElement } from "./dom.js";
import { handleCatalogClick } from "./actions.js";
import { DEFAULT_QUERY } from "./types/catalog-query.js";
import { readCatalogQuery } from "./catalog-query.js";
import { fillFilterForm, readQueryFromForm } from "./filter-form.js";
import { readLinkTarget } from "./pagination-view.js";
import { showNotice } from "./notice.js";
import { debounce } from "./debounce.js";
const list = requireElement(document, "#breed-list", HTMLUListElement);
const template = requireElement(document, "#breed-template", HTMLTemplateElement);
const favorites = requireElement(document, "#favorites", HTMLElement);
const count = requireElement(document, "#catalog-count", HTMLDataElement);
const form = requireElement(document, "#catalog-filters", HTMLFormElement);
const panel = requireElement(document, "#catalog-stats", HTMLElement);
const favoriteIds = new Set();
const status = requireElement(document, "#catalog-status", HTMLElement);
const empty = requireElement(document, "#catalog-empty", HTMLElement);
const error = requireElement(document, "#catalog-error", HTMLElement);
const retry = requireElement(error, "button", HTMLButtonElement);
const nav = requireElement(document, "#pagination", HTMLElement);
const heading = requireElement(document, "#catalog-heading", HTMLElement);
showNotice(requireElement(document, "#notice", HTMLElement));
const service = createService();
const { loadCatalog, cancel } = createCatalogLoader(service, {
    nav, heading, list, template, count, panel, status, favoriteIds, empty, error, retry,
});
function applyForm(push = true) {
    delayedSearch.cancel();
    void loadCatalog(readQueryFromForm(form), push);
}
const delayedSearch = debounce(() => applyForm(false), 250);
form.addEventListener("input", event => {
    if (event.target instanceof HTMLInputElement && event.target.name === "q") {
        cancel();
        delayedSearch();
    }
});
form.addEventListener("focusin", event => {
    const field = event.target;
    if (field instanceof HTMLInputElement && field.name === "category") {
        field.labels?.[0]?.scrollIntoView({ block: "nearest", inline: "nearest" });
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
    if (empty.contains(document.activeElement))
        requireElement(form, "#search-input", HTMLInputElement).focus();
    void loadCatalog(DEFAULT_QUERY, true);
});
function restore() {
    delayedSearch.cancel();
    const state = readCatalogQuery(new URLSearchParams(location.search));
    fillFilterForm(form, state);
    void loadCatalog(state);
}
nav.addEventListener("click", event => {
    const state = readLinkTarget(event);
    if (state === null)
        return;
    delayedSearch.cancel();
    fillFilterForm(form, state);
    void loadCatalog(state, true, true);
});
window.addEventListener("popstate", restore);
retry.addEventListener("click", restore);
list.addEventListener("click", event => handleCatalogClick(event, list, favorites, favoriteIds));
restore();
//# sourceMappingURL=main.js.map