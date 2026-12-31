import { renderPagination } from "./pagination-view.js";
import { catalogUrl } from "./catalog-query.js";
import { createLatestRequest } from "./latest-request.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
import { renderCatalogState } from "./catalog-view.js";
export function createCatalogLoader(service, view) {
    const latest = createLatestRequest();
    let initialAnchor = location.hash.slice(1);
    async function loadCatalog(state, push = false, focus = false) {
        const url = catalogUrl(state);
        if (push)
            url.hash = focus ? "catalog" : "";
        if (url.href !== location.href) {
            if (push)
                history.pushState(null, "", url);
            else
                history.replaceState(history.state, "", url);
        }
        view.nav.hidden = true;
        renderCatalogState(view, { status: "loading" }, state);
        try {
            const result = await latest.run(signal => service.getPage(state, signal));
            const current = { ...state, page: result.page };
            if (result.page !== state.page)
                history.replaceState(history.state, "", catalogUrl(current));
            renderCatalogState(view, toListState(result.data), current, result.total);
            renderPagination(view.nav, current, result.pages);
            if (focus)
                view.heading.focus();
            if (initialAnchor && result.data.some(item => item.id === initialAnchor)) {
                document.getElementById(initialAnchor)?.scrollIntoView();
                initialAnchor = "";
            }
        }
        catch (error) {
            if (isAbortError(error))
                return;
            console.error(error);
            renderCatalogState(view, { status: "error", ...describeError(error) }, state);
        }
    }
    return { loadCatalog, cancel: latest.cancel };
}
//# sourceMappingURL=catalog-loader.js.map