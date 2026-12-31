import { PER_PAGE } from "./types/catalog-query.js";
export function paginate(items, requested, perPage = PER_PAGE) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const page = Math.min(pages, Math.max(1, Number.isSafeInteger(requested) ? requested : 1));
    return { data: items.slice((page - 1) * perPage, page * perPage), page, pages, total };
}
//# sourceMappingURL=paginate.js.map