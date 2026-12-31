import type { BreedService } from "./breed-service.js";
import type { FilterState } from "./types/filter-state.js";
import { applyFilters } from "./collection.js";
import { createLatestRequest } from "./latest-request.js";
import { isAbortError } from "./errors.js";
import { updateUrl } from "./filters.js";
import { describeError, toListState } from "./load-state.js";
import { renderCatalogState, type CatalogView } from "./catalog-view.js";

export function createCatalogLoader(service: BreedService, view: CatalogView) {
  const latest = createLatestRequest();
  let initialAnchor = location.hash.slice(1);

  async function loadCatalog(state: FilterState): Promise<void> {
    const query = state.q.trim();
    renderCatalogState(view, { status: "loading" }, state);
    try {
      updateUrl(state);
      const data = await latest.run(signal =>
        query ? service.searchItems(query, signal) : service.getItems(signal));
      const items = applyFilters(data, { ...state, q: "" });
      renderCatalogState(view, toListState(items), state);
      if (initialAnchor.startsWith("breed-")) {
        document.getElementById(initialAnchor)?.scrollIntoView();
        initialAnchor = "";
      }
    } catch (error) {
      if (isAbortError(error)) return;
      console.error(error);
      renderCatalogState(view, { status: "error", ...describeError(error) }, state);
    }
  }
  return { loadCatalog, cancel: latest.cancel };
}
