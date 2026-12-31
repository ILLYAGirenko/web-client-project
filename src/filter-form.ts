import { readFilterState } from "./filters.js";
import { requireElement } from "./dom.js";
import type { CatalogQuery } from "./types/catalog-query.js";

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const state = readFilterState(new FormData(form));
  return { ...state, q: state.q.trim(), page: 1 };
}

export function fillFilterForm(form: HTMLFormElement, state: CatalogQuery): void {
  requireElement(form, "#search-input", HTMLInputElement).value = state.q;
  requireElement(form, "#hypoallergenic-filter", HTMLInputElement).checked = state.hypoallergenic;
  requireElement(form, `[name="category"][value="${state.category}"]`, HTMLInputElement).checked = true;
  requireElement(form, "#sort-select", HTMLSelectElement).value = state.sort;
}
