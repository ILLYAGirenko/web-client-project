import { DEFAULT_STATE, type FilterState } from "./filter-state.js";

export interface CatalogQuery extends FilterState {
  page: number;
}

export const DEFAULT_QUERY: Readonly<CatalogQuery> = { ...DEFAULT_STATE, page: 1 };
export const PER_PAGE = 6;

export interface Page<T> {
  data: T[];
  page: number;
  pages: number;
  total: number;
}
