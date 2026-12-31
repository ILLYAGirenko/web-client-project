import type { Breed } from "./types/breed.js";
import { PER_PAGE } from "./types/catalog-query.js";
import type { FilterState } from "./types/filter-state.js";
import type { LoadState } from "./load-state.js";
import { pluralize, categoryLabel } from "./format.js";
import { renderCatalog } from "./catalog.js";
import { renderStats } from "./stats.js";
import { requireElement } from "./dom.js";

export interface CatalogView {
  nav: HTMLElement;
  heading: HTMLElement;
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  count: HTMLDataElement;
  panel: HTMLElement;
  status: HTMLElement;
  empty: HTMLElement;
  error: HTMLElement;
  retry: HTMLButtonElement;
  favoriteIds: ReadonlySet<string>;
}

function skeleton(): HTMLLIElement {
  const entry = document.createElement("li");
  entry.className = "breed-card skeleton";
  entry.setAttribute("aria-hidden", "true");
  entry.append(document.createElement("span"));
  return entry;
}

export function renderCatalogState(view: CatalogView, state: LoadState<Breed[]>, filters: FilterState, total = 0): void {
  const { list, template, count, panel, status, empty, error, retry, favoriteIds } = view;
  const query = filters.q.trim();
  const loading = state.status === "loading";
  list.setAttribute("aria-busy", String(loading));
  count.hidden = state.status !== "success";
  panel.hidden = state.status === "empty" || state.status === "error";
  if (loading) {
    for (const value of panel.querySelectorAll("[data-stat]")) value.textContent = "—";
  }
  empty.hidden = state.status !== "empty";
  error.hidden = state.status !== "error";
  status.textContent = "";
  list.replaceChildren();
  switch (state.status) {
    case "loading":
      status.textContent = "Завантаження…";
      list.replaceChildren(...Array.from({ length: PER_PAGE }, skeleton));
      return;
    case "success":
      renderCatalog(state.data, list, template, { query, favoriteIds });
      renderStats(panel, state.data);
      count.value = String(total);
      count.textContent = pluralize(total);
      status.textContent = "Знайдено";
      return;
    case "empty": {
      if (total > 0) {
        requireElement(empty, "p", HTMLElement).textContent = "На цій сторінці немає коректних записів.";
        requireElement(empty, "button", HTMLButtonElement).hidden = true;
        return;
      }
      const group = filters.category ? ` Розмірна група — ${categoryLabel(filters.category)}.` : "";
      const filtered = Boolean(query || group || filters.hypoallergenic);
      const message = query ? `Нічого не знайдено за запитом «${query}».`
        : filtered ? "За цими фільтрами порід не знайдено." : "У каталозі поки немає порід.";
      requireElement(empty, "p", HTMLElement).textContent = message + group;
      requireElement(empty, "button", HTMLButtonElement).hidden = filtered === false;
      return;
    }
    case "error":
      requireElement(error, "p", HTMLElement).textContent = state.message;
      retry.hidden = state.canRetry === false;
      return;
    default:
      state satisfies never;
  }
}
