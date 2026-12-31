import type { BreedService } from "./breed-service.js";
import type { FilterState } from "./types/filter-state.js";
import { applyFilters } from "./collection.js";
import { createLatestRequest, withTimeout } from "./latest-request.js";
import { isAbortError } from "./errors.js";
import { updateUrl } from "./filters.js";
import { pluralize } from "./format.js";
import { renderCatalog } from "./catalog.js";
import { renderStats } from "./stats.js";
import { requireElement } from "./dom.js";

interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  count: HTMLDataElement;
  form: HTMLFormElement;
  panel: HTMLElement;
  status: HTMLElement;
  favoriteIds: ReadonlySet<string>;
}

export function createCatalogLoader(service: BreedService, view: CatalogView) {
  const latest = createLatestRequest();
  const { list, template, count, form, panel, status, favoriteIds } = view;

  let initialAnchor = location.hash.slice(1);

  async function loadCatalog(state: FilterState): Promise<void> {
    const query = state.q.trim();
    status.textContent = "Завантаження…";
    status.classList.remove("load-error");
    list.setAttribute("aria-busy", "true");
    list.replaceChildren();
    count.hidden = true;
    panel.hidden = true;
    try {
      updateUrl(state);
      const data = await latest.run(signal => withTimeout(
        timed => query ? service.searchItems(query, timed) : service.getItems(timed), signal,
      ));
      const items = applyFilters(data, { ...state, q: "" });
      const category = requireElement(form, "#size-" + (state.category || "all"), HTMLInputElement);
      renderCatalog(items, list, template, {
        query, category: category.labels?.[0]?.textContent ?? "",
        hasData: data.length > 0 || query.length > 0, favoriteIds,
      });
      renderStats(panel, items);
      panel.hidden = false;
      count.value = String(items.length);
      count.textContent = pluralize(items.length);
      count.hidden = false;
      status.textContent = "Знайдено";
      if (initialAnchor.startsWith("breed-")) {
        document.getElementById(initialAnchor)?.scrollIntoView();
        initialAnchor = "";
      }
    } catch (error) {
      if (isAbortError(error)) return;
      console.error(error);
      status.classList.add("load-error");
      status.textContent = error instanceof Error && error.name === "TimeoutError"
        ? "Час очікування вичерпано. Спробуйте ще раз."
        : "Не вдалося завантажити каталог. Спробуйте ще раз.";
    }
    list.removeAttribute("aria-busy");
  }
  return { loadCatalog, cancel: latest.cancel };
}
