import { catalogUrl, readCatalogQuery } from "./catalog-query.js";
export function renderPagination(nav, state, pages) {
    nav.replaceChildren();
    nav.hidden = pages <= 1;
    if (nav.hidden)
        return;
    const numbers = new Set([1]);
    for (let i = Math.max(1, state.page - 2); i <= Math.min(pages, state.page + 2); i++)
        numbers.add(i);
    numbers.add(pages);
    let previous = 0;
    for (const page of numbers) {
        if (page > previous + 1)
            nav.append("…");
        const link = document.createElement("a");
        const url = catalogUrl({ ...state, page });
        url.hash = "catalog";
        link.href = url.href;
        link.textContent = String(page);
        link.setAttribute("aria-label", `Сторінка ${page}`);
        if (page === state.page)
            link.setAttribute("aria-current", "page");
        nav.append(link);
        previous = page;
    }
}
export function readLinkTarget(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.shiftKey ||
        event.altKey || event.metaKey || event.target instanceof Element === false)
        return null;
    const link = event.target.closest("a");
    if (link === null)
        return null;
    event.preventDefault();
    return readCatalogQuery(new URL(link.href).searchParams);
}
//# sourceMappingURL=pagination-view.js.map