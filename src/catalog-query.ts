import { DEFAULT_QUERY, PER_PAGE, type CatalogQuery } from "./types/catalog-query.js";
import type { SortKey } from "./types/filter-state.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
import { normalize } from "./collection.js";

const SORT_PARAMS = {
  "name-asc": "title", "life-desc": "-lifeAverage", "weight-asc": "weight",
  "weight-desc": "-weight", "date-desc": "-addedAt",
} satisfies Record<SortKey, string>;

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "";
  const raw = params.get("page") ?? "";
  const page = Number(raw);
  return {
    q: params.get("q")?.trim() ?? "",
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    hypoallergenic: params.get("hypoallergenic") === "true",
    page: /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(page) ? page : 1,
  };
}

export function writeCatalogQuery(state: CatalogQuery): string {
  const params = new URLSearchParams();
  for (const key of ["q", "category", "hypoallergenic", "sort", "page"] as const) {
    if (state[key] !== DEFAULT_QUERY[key]) params.set(key, String(state[key]));
  }
  return params.toString();
}

export function catalogUrl(state: CatalogQuery): URL {
  const url = new URL(location.href);
  for (const key of Object.keys(DEFAULT_QUERY)) url.searchParams.delete(key);
  for (const [key, value] of new URLSearchParams(writeCatalogQuery(state))) url.searchParams.set(key, value);
  return url;
}

export function buildWhere(state: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (state.category) where.category = { eq: state.category };
  if (state.hypoallergenic) where.hypoallergenic = { eq: true };
  const contains = normalize(state.q);
  if (contains) where.or = [{ title: { contains } }, { description: { contains } }];
  return Object.keys(where).length ? where : null;
}

export function buildCatalogParams(state: CatalogQuery): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[state.sort], _page: String(state.page), _per_page: String(PER_PAGE),
  };
  const where = buildWhere(state);
  if (where) params._where = JSON.stringify(where);
  return params;
}
