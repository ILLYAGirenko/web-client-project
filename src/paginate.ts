import { PER_PAGE, type Page } from "./types/catalog-query.js";

export function paginate<T>(items: readonly T[], requested: number, perPage = PER_PAGE): Page<T> {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(pages, Math.max(1, Number.isSafeInteger(requested) ? requested : 1));
  return { data: items.slice((page - 1) * perPage, page * perPage), page, pages, total };
}
